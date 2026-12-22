#!/usr/bin/env node

/**
 * Automated Database Setup & Seeding Script for Terra Interface
 * Creates local DB if missing, generates Prisma client, pushes schema, and seeds canonical data.
 */

import { execSync } from 'node:child_process';
import { resolveDatabaseConfig } from '../src/config/env.js';
import { createDatabaseIfMissing } from './db-create.js';

const dbConfig = resolveDatabaseConfig(process.env);
process.env.DATABASE_URL = dbConfig.url;

console.log('================================================================');
console.log('TERRA INTERFACE — POSTGRESQL DATABASE INITIALIZER');
console.log(`Target Mode: ${dbConfig.mode} (${dbConfig.host}:${dbConfig.port}/${dbConfig.database})`);
console.log('================================================================');

try {
  console.log('\n[1/4] Ensuring target PostgreSQL database exists...');
  await createDatabaseIfMissing();

  console.log('\n[2/4] Generating Prisma Client artifacts...');
  execSync('npx prisma generate', { stdio: 'inherit' });

  console.log('\n[3/4] Synchronizing schema with PostgreSQL database...');
  execSync('npx prisma db push --skip-generate', { stdio: 'inherit' });

  console.log('\n[4/4] Running canonical homestead & user seeders...');
  execSync('node prisma/seeders/seed.js --demo', { stdio: 'inherit' });

  console.log('\nDatabase initialization completed successfully!');
} catch (error) {
  console.error('\nDatabase initialization failed:', error.message);
  process.exit(1);
}
