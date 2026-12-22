#!/usr/bin/env node

import pg from 'pg';
import { resolveDatabaseConfig } from '../src/config/env.js';

const { Client } = pg;

export async function createDatabaseIfMissing() {
  const cfg = resolveDatabaseConfig(process.env);

  if (cfg.skipDbCreate) {
    console.log(`[db:create] Skipped for ${cfg.mode} database (${cfg.host}:${cfg.port}/${cfg.database})`);
    return { created: false, skipped: true, mode: cfg.mode };
  }

  const adminClient = new Client({
    host: cfg.host,
    port: cfg.port,
    user: cfg.user,
    password: cfg.password,
    database: 'postgres',
    ssl: cfg.ssl ? { rejectUnauthorized: false } : false,
  });

  await adminClient.connect();
  try {
    const exists = await adminClient.query('SELECT 1 FROM pg_database WHERE datname = $1', [cfg.database]);
    if (exists.rowCount > 0) {
      console.log(`[db:create] Local database "${cfg.database}" already exists at ${cfg.host}:${cfg.port}.`);
      return { created: false, skipped: false, mode: cfg.mode };
    }
    const safeName = cfg.database.replace(/"/g, '""');
    await adminClient.query(`CREATE DATABASE "${safeName}"`);
    console.log(`[db:create] Created local database "${cfg.database}" at ${cfg.host}:${cfg.port}.`);
    return { created: true, skipped: false, mode: cfg.mode };
  } finally {
    await adminClient.end();
  }
}

const isDirect = process.argv[1] && process.argv[1].endsWith('db-create.js');
if (isDirect) {
  createDatabaseIfMissing().catch((err) => {
    console.error('[db:create] Failed:', err.message);
    process.exit(1);
  });
}
