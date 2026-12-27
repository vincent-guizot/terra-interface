import { STANDARD_UNITS } from '../../constants/catalog.constants.js';
import { BadRequestException, NotFoundException } from '../../common/errors/http-exceptions.js';
import { prisma as defaultPrisma } from '../../prisma/prisma.service.js';
import catalogRepository from './catalog.repository.js';

export class CatalogService {
  constructor(prisma = defaultPrisma) {
    this.prisma = prisma;
  }

  async getCategories(domain) {
    try {
      const where = domain ? { domain } : {};
      const categories = await this.prisma.productCategory.findMany({
        where,
        include: { products: true },
        orderBy: { name: 'asc' },
      });
      if (categories.length > 0) return categories;
    } catch {
      // Fallback to canonical categories
    }
    return [
      { id: 'cat-veg', name: 'Vegetables & Leafy Greens', domain: 'CULTIVATION', icon: 'Grass' },
      { id: 'cat-fun', name: 'Gourmet Mushrooms & Fungi', domain: 'CULTIVATION', icon: 'Spa' },
      { id: 'cat-pou', name: 'Poultry & Layers', domain: 'LIVESTOCK', icon: 'Pets' },
      { id: 'cat-rum', name: 'Small Ruminants (Goats & Sheep)', domain: 'LIVESTOCK', icon: 'Pets' },
      { id: 'cat-fin', name: 'Freshwater Finfish', domain: 'AQUACULTURE', icon: 'SetMeal' },
      { id: 'cat-bsf', name: 'BSF Bioconversion Biomass', domain: 'CIRCULAR', icon: 'Loop' },
      { id: 'cat-cmp', name: 'Bokashi & Biochar Compost', domain: 'CIRCULAR', icon: 'Yard' },
    ];
  }

  async createCategory(dto) {
    const homestead = await this.prisma.homestead.findFirst();
    if (!homestead) throw new NotFoundException('Homestead record not found');
    return this.prisma.productCategory.create({
      data: {
        homesteadId: homestead.id,
        name: dto.name,
        domain: dto.domain,
        icon: dto.icon || 'Grass',
      },
    });
  }

  async getProducts(categoryId) {
    if (!categoryId) {
      return catalogRepository.getProducts();
    }
    try {
      const products = await this.prisma.productDefinition.findMany({
        where: { categoryId },
        include: { category: true, defaultUnit: true },
        orderBy: { name: 'asc' },
      });
      if (products.length > 0) return products;
    } catch {
      // Fallback to canonical products
    }
    return catalogRepository.getProducts();
  }

  async createProduct(dto) {
    return this.prisma.productDefinition.create({
      data: {
        name: dto.name,
        sku: dto.sku,
        categoryId: dto.categoryId,
        defaultUnitId: dto.defaultUnitId,
        densityKgPerL: dto.densityKgPerL,
      },
    });
  }

  async getUnits() {
    return STANDARD_UNITS;
  }

  async convertUnit(dto = {}) {
    if (
      !Number.isFinite(dto.quantity) ||
      dto.quantity < 0 ||
      typeof dto.sourceUnit !== 'string' ||
      !dto.sourceUnit.trim() ||
      typeof dto.targetUnit !== 'string' ||
      !dto.targetUnit.trim()
    ) {
      throw new BadRequestException('Provide a nonnegative quantity and both unit symbols.');
    }
    const src = STANDARD_UNITS.find((u) => u.symbol.toLowerCase() === dto.sourceUnit.trim().toLowerCase());
    const tgt = STANDARD_UNITS.find((u) => u.symbol.toLowerCase() === dto.targetUnit.trim().toLowerCase());
    if (!src) throw new NotFoundException(`Source unit '${dto.sourceUnit}' not recognized`);
    if (!tgt) throw new NotFoundException(`Target unit '${dto.targetUnit}' not recognized`);
    if (src.symbol === tgt.symbol) {
      return { convertedQuantity: dto.quantity, targetUnit: tgt.symbol, sourceUnit: src.symbol };
    }
    if (src.dimension === tgt.dimension && (src.dimension === 'MASS' || src.dimension === 'VOLUME')) {
      const baseValue = dto.quantity * src.factor;
      return {
        convertedQuantity: baseValue / tgt.factor,
        targetUnit: tgt.symbol,
        sourceUnit: src.symbol,
        dimension: src.dimension,
      };
    }
    if (
      (src.dimension === 'MASS' && tgt.dimension === 'VOLUME') ||
      (src.dimension === 'VOLUME' && tgt.dimension === 'MASS')
    ) {
      if (!Number.isFinite(dto.densityKgPerL) || dto.densityKgPerL <= 0) {
        throw new BadRequestException(
          `Cross-dimension conversion between ${src.dimension} and ${tgt.dimension} requires calibrated density (densityKgPerL > 0)`,
        );
      }
      if (src.dimension === 'MASS') {
        const kg = dto.quantity * src.factor;
        const liters = kg / dto.densityKgPerL;
        return {
          convertedQuantity: liters / tgt.factor,
          targetUnit: tgt.symbol,
          sourceUnit: src.symbol,
          densityApplied: dto.densityKgPerL,
        };
      }
      const liters = dto.quantity * src.factor;
      const kg = liters * dto.densityKgPerL;
      return {
        convertedQuantity: kg / tgt.factor,
        targetUnit: tgt.symbol,
        sourceUnit: src.symbol,
        densityApplied: dto.densityKgPerL,
      };
    }
    throw new BadRequestException(
      `Cannot convert between incompatible dimensions: ${src.dimension} (${src.symbol}) and ${tgt.dimension} (${tgt.symbol})`,
    );
  }

  async getMeasurementUnits() {
    return catalogRepository.getMeasurementUnits();
  }
}

export default new CatalogService(defaultPrisma);
