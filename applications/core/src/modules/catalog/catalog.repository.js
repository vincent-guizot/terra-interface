import prisma from '../../prisma/prisma.service.js';
import { STANDARD_MEASUREMENT_UNITS } from '../../constants/homestead.constants.js';

const CANONICAL_PRODUCTS = [
  {
    id: 'PRD-01',
    sku: 'CUL-BOK-CHOY',
    name: 'Bok Choy White Stem',
    domain: 'CULTIVATION',
    category: 'Leafy Greens',
    defaultUnit: 'kg',
    densityKgPerL: 0.35,
  },
  {
    id: 'PRD-02',
    sku: 'CUL-OYSTER-MSH',
    name: 'Grey Oyster Mushroom',
    domain: 'CULTIVATION',
    category: 'Fungi',
    defaultUnit: 'kg',
  },
  {
    id: 'PRD-03',
    sku: 'LIV-AYAM-KUB',
    name: 'Ayam KUB (Layers & Meat)',
    domain: 'LIVESTOCK',
    category: 'Poultry',
    defaultUnit: 'birds',
  },
  {
    id: 'PRD-04',
    sku: 'LIV-BOER-GOAT',
    name: 'Kambing Boer Cross',
    domain: 'LIVESTOCK',
    category: 'Ruminant',
    defaultUnit: 'head',
  },
  {
    id: 'PRD-05',
    sku: 'AQU-NILE-TILAPIA',
    name: 'Nile Tilapia (Oreochromis niloticus)',
    domain: 'AQUACULTURE',
    category: 'Finfish',
    defaultUnit: 'kg',
  },
  {
    id: 'PRD-06',
    sku: 'CIR-BSF-LARVAE',
    name: 'Live BSF Prepupae (42% Crude Protein)',
    domain: 'CIRCULAR',
    category: 'Insect Protein',
    defaultUnit: 'kg',
  },
  {
    id: 'PRD-07',
    sku: 'CIR-BOKASHI-COMPOST',
    name: 'Thermophilic Bokashi Cured Compost',
    domain: 'CIRCULAR',
    category: 'Bio-Fertilizer',
    defaultUnit: 'kg',
  },
];

export class CatalogRepository {
  async getMeasurementUnits() {
    try {
      const units = await prisma.measurementUnit.findMany({ orderBy: { symbol: 'asc' } });
      if (units.length > 0) return units;
    } catch {
      // Fallback to standard units
    }
    return STANDARD_MEASUREMENT_UNITS;
  }

  async getProducts() {
    try {
      const products = await prisma.productDefinition.findMany({
        include: { category: true, defaultUnit: true },
        orderBy: { name: 'asc' },
      });
      if (products.length > 0) {
        return products.map((p) => ({
          id: p.id,
          sku: p.sku,
          name: p.name,
          domain: p.category?.domain ?? 'CULTIVATION',
          category: p.category?.name ?? 'General',
          defaultUnit: p.defaultUnit?.symbol ?? 'kg',
          densityKgPerL: p.densityKgPerL ?? undefined,
        }));
      }
    } catch {
      // Fallback to canonical products
    }
    return CANONICAL_PRODUCTS;
  }
}

export default new CatalogRepository();
