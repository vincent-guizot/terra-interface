import assert from 'node:assert/strict';
import test from 'node:test';
import app from '../src/app.js';
import prisma from '../src/prisma/prisma.service.js';
import { resolveDatabaseConfig } from '../src/config/env.js';

const MANDATORY_USERS = [
  { email: 'vincent@owner.com', role: 'ADMIN' },
  { email: 'admin@mail.com', role: 'ADMIN' },
  { email: 'tests@mail.com', role: 'ADMIN' },
  { email: 'dino@mail.com', role: 'MEMBER' },
  { email: 'dina@mail.com', role: 'MEMBER' },
];

test('Neon-to-local database fallback matrix enforces priority, placeholder safety, and test isolation', () => {
  const s1 = resolveDatabaseConfig({
    NODE_ENV: 'development',
    NEON_DATABASE_URL: 'postgresql://user:pass@ep-demo.us-east-2.aws.neon.tech/terra',
    DATABASE_URL: 'postgresql://postgres:admin@localhost:1000/terra_interface',
  });
  assert.equal(s1.mode, 'NEON');
  assert.equal(s1.ssl, true);
  assert.equal(s1.skipDbCreate, true);

  const s2 = resolveDatabaseConfig({
    NODE_ENV: 'development',
    NEON_DATABASE_URL: '   ',
    DATABASE_URL: '',
    PGHOST: 'localhost',
    PGPORT: '1000',
    PGDATABASE: 'terra_interface',
  });
  assert.equal(s2.mode, 'LOCAL');
  assert.equal(s2.port, 1000);
  assert.equal(s2.ssl, false);
  assert.equal(s2.skipDbCreate, false);

  const s3 = resolveDatabaseConfig({
    NODE_ENV: 'development',
    NEON_DATABASE_URL: 'postgresql://<user>:<pass>@<host>/<db>',
    DATABASE_URL: 'not-a-valid-url',
  });
  assert.equal(s3.mode, 'LOCAL');
  assert.equal(s3.port, 1000);

  const s4 = resolveDatabaseConfig({
    NODE_ENV: 'test',
    NEON_DATABASE_URL: 'postgresql://user:pass@ep-demo.us-east-2.aws.neon.tech/terra',
    PGPORT: '1000',
  });
  assert.equal(s4.mode, 'LOCAL');
  assert.equal(s4.port, 1000);

  const s5 = resolveDatabaseConfig({
    NODE_ENV: 'development',
    NEON_DIRECT_URL: 'postgresql://user:pass@ep-direct.us-east-2.aws.neon.tech/terra',
    NEON_DATABASE_URL: 'postgresql://user:pass@ep-pool.us-east-2.aws.neon.tech/terra',
  });
  assert.equal(s5.source, 'NEON_DIRECT_URL');
  assert.equal(s5.mode, 'NEON');
});

test('Auth (5 mandatory default users), Observability RBAC & OpenAPI 3.0.3 Swagger end-to-end', async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;

  try {
    // 1. Public observability endpoints
    for (const path of ['/api/health', '/api/version', '/api/public']) {
      const res = await fetch(`${base}${path}`);
      assert.equal(res.status, 200, `${path} should return 200`);
      const body = await res.json();
      assert.equal(body.success, true);
      assert.equal(body.error, null);
      assert.ok(body.requestId);
    }

    // 2. All 5 mandatory default users authenticate with password 123
    let adminTokens = null;
    let memberTokens = null;
    for (const u of MANDATORY_USERS) {
      const res = await fetch(`${base}/api/v1/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: u.email, password: '123' }),
      });
      assert.equal(res.status, 200, `Login failed for ${u.email}`);
      const body = await res.json();
      assert.equal(body.success, true);
      assert.equal(body.data.user.email, u.email);
      assert.equal(body.data.user.role, u.role);
      assert.ok(body.data.accessToken);
      assert.ok(body.data.refreshToken);
      if (u.email === 'tests@mail.com') adminTokens = body.data;
      if (u.email === 'dino@mail.com') memberTokens = body.data;
    }

    // 3. /auth/me, /auth/refresh, RBAC on /api/monitoring & /api/activities
    const meRes = await fetch(`${base}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${adminTokens.accessToken}` },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.data.email, 'tests@mail.com');

    const unauthMon = await fetch(`${base}/api/monitoring`);
    assert.equal(unauthMon.status, 401);

    const memberMon = await fetch(`${base}/api/monitoring`, {
      headers: { Authorization: `Bearer ${memberTokens.accessToken}` },
    });
    assert.equal(memberMon.status, 403);

    const adminMon = await fetch(`${base}/api/monitoring`, {
      headers: { Authorization: `Bearer ${adminTokens.accessToken}` },
    });
    assert.equal(adminMon.status, 200);
    const monBody = await adminMon.json();
    assert.equal(monBody.data.database.counts.users >= 5, true);

    const adminAct = await fetch(`${base}/api/activities?page=1&limit=10`, {
      headers: { Authorization: `Bearer ${adminTokens.accessToken}` },
    });
    assert.equal(adminAct.status, 200);
    const actBody = await adminAct.json();
    assert.ok(Array.isArray(actBody.data));
    assert.ok(actBody.meta.pagination);
    assert.equal(actBody.meta.pagination.page, 1);

    const refRes = await fetch(`${base}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken: memberTokens.refreshToken }),
    });
    assert.equal(refRes.status, 200);
    const refBody = await refRes.json();
    assert.ok(refBody.data.accessToken);

    const logoutRes = await fetch(`${base}/api/v1/auth/logout`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${refBody.data.accessToken}` },
    });
    assert.equal(logoutRes.status, 200);
    const logoutBody = await logoutRes.json();
    assert.equal(logoutBody.data, null);

    // 4. Swagger OpenAPI 3.0.3 JSON check
    const docRes = await fetch(`${base}/api/docs.json`);
    assert.equal(docRes.status, 200);
    const doc = await docRes.json();
    assert.equal(doc.openapi, '3.0.3');
    assert.ok(Object.keys(doc.paths).length >= 100);
    assert.ok(doc.paths['/api/v1/auth/login']);
    assert.ok(doc.paths['/api/monitoring']);
    assert.ok(doc.components.schemas.ErrorEnvelope);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }
});
