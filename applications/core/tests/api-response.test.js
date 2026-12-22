import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';
import { sendSuccess, sendCreated, sendPaginated, sendDeleted, sendNoContent } from '../src/utils/response.js';
import { rateLimitHandler } from '../src/middlewares/rateLimiter.js';
import prisma from '../src/prisma/prisma.service.js';
import inventoryService from '../src/modules/inventory/inventory.service.js';
import activitiesService from '../src/modules/activities/activities.service.js';

prisma.aiRecommendation.count = async () => 1;
const { default: app } = await import('../src/app.js');
const schema = JSON.parse(await readFile(new URL('../docs/api-response.schema.json', import.meta.url), 'utf8'));

function checkEnvelope(payload) {
  const shape = schema.oneOf[payload.success ? 0 : 1];
  for (const key of shape.required) assert(Object.hasOwn(payload, key), `missing ${key}`);
  for (const key of Object.keys(payload)) assert(Object.hasOwn(shape.properties, key), `unexpected ${key}`);
  assert.equal(typeof payload.message, 'string');
  if (payload.success) {
    assert.equal(payload.error, null);
  } else {
    assert.equal(payload.data, null);
    assert.equal(payload.meta, null);
    assert.equal(typeof payload.error.code, 'string');
    assert(Object.hasOwn(payload.error, 'details'));
    assert(!Object.hasOwn(payload.error, 'stack'));
  }
}

function responseRecorder(requestId = 'req-test-123') {
  return {
    req: { requestId },
    locals: { requestId },
    status(code) { this.statusCode = code; return this; },
    json(data) { this.body = data; return this; },
    send() { return this; },
  };
}

test('formatters emit standardized 6-key envelope with pagination and delete semantics', () => {
  const response = responseRecorder();
  sendSuccess(response, [], 'Empty collection', 200, { source: 'demo' });
  checkEnvelope(response.body);
  assert.deepEqual(response.body.data, []);
  assert.deepEqual(response.body.meta, { source: 'demo' });
  assert.equal(response.body.requestId, 'req-test-123');

  const created = responseRecorder();
  sendCreated(created, { id: 'new' });
  checkEnvelope(created.body);
  assert.equal(created.statusCode, 201);

  const paginated = responseRecorder();
  sendPaginated(paginated, [{ id: '1' }], { page: 1, limit: 20, total: 25 });
  checkEnvelope(paginated.body);
  assert.equal(paginated.body.meta.pagination.totalPages, 2);
  assert.equal(paginated.body.meta.pagination.hasNextPage, true);
  assert.equal(paginated.body.meta.pagination.hasPrevPage, false);

  const deleted = responseRecorder();
  sendDeleted(deleted);
  checkEnvelope(deleted.body);
  assert.equal(deleted.statusCode, 200);
  assert.equal(deleted.body.data, null);

  const empty = responseRecorder();
  sendNoContent(empty);
  assert.equal(empty.statusCode, 204);
  assert.equal(empty.body, undefined);
});

test('rate-limit responses generate the standardized 6-key error envelope', () => {
  const first = responseRecorder('req-rl-1');
  rateLimitHandler({}, first);
  assert.equal(first.statusCode, 429);
  checkEnvelope(first.body);
  assert.equal(first.body.error.code, 'RATE_LIMIT_EXCEEDED');
  assert.equal(first.body.requestId, 'req-rl-1');
});

test('REST routes emit uniform 6-key success, not-found, validation and parser errors with X-Request-Id', async () => {
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const base = `http://127.0.0.1:${server.address().port}`;
  const oldSummary = inventoryService.getSummary;
  const originalCreate = activitiesService.createTask;
  const originalLookup = activitiesService.getTaskById;
  activitiesService.createTask = async (dto) => ({ id: 'test', ...dto });
  activitiesService.getTaskById = async () => null;
  try {
    for (const endpoint of ['/api/v1/events/audit', '/api/v1/energy-water/gateway/status', '/api/v1/cultivation/microgreens/calibration']) {
      const response = await fetch(base + endpoint, { headers: { 'X-Request-Id': 'trace-terra-001' } });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('x-request-id'), 'trace-terra-001');
      const body = await response.json();
      checkEnvelope(body);
      assert.equal(body.requestId, 'trace-terra-001');
    }

    const created = await fetch(base + '/api/v1/activities/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: 'Response contract test' }),
    });
    assert.equal(created.status, 201);
    const createdBody = await created.json();
    checkEnvelope(createdBody);
    assert.equal(createdBody.data.title, 'Response contract test');

    for (const endpoint of ['/api/v1/unknown-contract-route', '/api/v1/activities/tasks/nonexistent-contract-task']) {
      const response = await fetch(base + endpoint);
      assert.equal(response.status, 404);
      checkEnvelope(await response.json());
    }

    const invalid = await fetch(base + '/api/v1/energy-water/gateway/ingest', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{}',
    });
    assert.equal(invalid.status, 400);
    const invalidBody = await invalid.json();
    checkEnvelope(invalidBody);
    assert.equal(invalidBody.error.code, 'VALIDATION_ERROR');
    assert(Array.isArray(invalidBody.error.details));

    const malformed = await fetch(base + '/api/v1/activities/tasks', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{',
    });
    const malformedBody = await malformed.json();
    assert.equal(malformed.status, 400);
    checkEnvelope(malformedBody);
    assert.equal(malformedBody.error.code, 'INVALID_JSON');

    inventoryService.getSummary = async () => {
      throw new Error('private-database-diagnostics');
    };
    const failure = await fetch(base + '/api/v1/inventory/summary');
    const failureBody = await failure.json();
    assert.equal(failure.status, 500);
    checkEnvelope(failureBody);
    assert(!JSON.stringify(failureBody).includes('private-database-diagnostics'));
    assert.equal(failureBody.error.details, null);
  } finally {
    inventoryService.getSummary = oldSummary;
    activitiesService.createTask = originalCreate;
    activitiesService.getTaskById = originalLookup;
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await prisma.$disconnect();
  }
});
