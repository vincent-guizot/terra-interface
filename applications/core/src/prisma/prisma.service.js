import { PrismaClient } from '@prisma/client';
import { resolveDatabaseConfig } from '../config/env.js';

export const dbConfig = resolveDatabaseConfig(process.env);
export const databaseUrl = dbConfig.url;

export class PrismaService extends PrismaClient {
  constructor() {
    super({ datasources: { db: { url: databaseUrl } } });
  }

  static getInstance() {
    if (!PrismaService.instance) PrismaService.instance = new PrismaService();
    return PrismaService.instance;
  }
}

export const prisma = PrismaService.getInstance();
export default prisma;
