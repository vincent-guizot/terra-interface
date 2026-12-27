import prisma from '../../prisma/prisma.service.js';
import { CANONICAL_PRODUCTION_DATA } from '../../constants/production.constants.js';

export { CANONICAL_PRODUCTION_DATA };

export class ProductionService {
  constructor(db = prisma) {
    this.prisma = db;
    this.production = { ...CANONICAL_PRODUCTION_DATA };
  }

  async getSummary() {
    const categories = await this.getCategories();
    let activeBatchesCount = this.production.summary?.activeBatchesCount;

    try {
      const count = await this.prisma.batch.count({ where: { status: 'ACTIVE' } });
      if (count > 0) activeBatchesCount = count;
    } catch {
      // Fallback to canonical summary count
    }

    return {
      homestead: "Vincent's Farm (300 m² Master Plan)",
      ...this.production.summary,
      ...(activeBatchesCount !== undefined && { activeBatchesCount }),
      categories,
      calculatedAt: new Date().toISOString(),
    };
  }

  async getCategories() {
    try {
      const types = await this.prisma.productionType.findMany({
        include: { _count: { select: { batches: true } } },
        orderBy: { name: 'asc' },
      });
      if (types.length > 0) {
        return types.map((t) => ({
          id: t.id,
          name: t.name,
          domain: t.domain,
          defaultUnit: t.defaultUnit,
          activeBatchesCount: t._count?.batches ?? 0,
        }));
      }
    } catch {
      // Fallback to canonical production categories
    }
    return this.production.categories;
  }

  async getCategoryById(id) {
    const categories = await this.getCategories();
    return categories.find((c) => c.id === id) || null;
  }
}

export default new ProductionService();
