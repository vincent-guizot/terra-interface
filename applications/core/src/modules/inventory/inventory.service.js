import { StockMovementType } from '@prisma/client';
import { BadRequestException, NotFoundException } from '../../common/errors/http-exceptions.js';
import { prisma as defaultPrisma } from '../../prisma/prisma.service.js';
import {
  CANONICAL_STORAGE_LOCATIONS,
  INITIAL_INVENTORY_ITEMS,
  INITIAL_STOCK_MOVEMENTS,
} from '../../constants/inventory/inventory.constants.js';

export class InventoryService {
  constructor(prisma = defaultPrisma) {
    this.prisma = prisma;
    this.logger = console;
    this.memoryLocations = [...CANONICAL_STORAGE_LOCATIONS];
    this.memoryItems = INITIAL_INVENTORY_ITEMS.map((item) => ({ ...item }));
    this.memoryMovements = INITIAL_STOCK_MOVEMENTS.map((movement) => ({ ...movement }));
  }

  async getStorageLocations() {
    try {
      const locations = await this.prisma.storageLocation.findMany({
        include: { items: true },
      });
      if (locations.length > 0) {
        return locations.map((loc) => ({
          id: loc.id,
          name: loc.name,
          type: loc.type,
          capacity: loc.capacityInfo || undefined,
          itemCount: loc.items.length,
        }));
      }
    } catch (err) {
      this.logger.warn(`Prisma getStorageLocations fallback: ${err.message}`);
    }
    return this.memoryLocations.map((loc) => ({
      ...loc,
      itemCount: this.memoryItems.filter((i) => i.locationId === loc.id).length,
    }));
  }

  async getItems(category, lowStockOnly) {
    try {
      const whereClause = {};
      if (category) whereClause.category = category;
      const items = await this.prisma.inventoryItem.findMany({
        where: whereClause,
        include: { location: true, movements: true },
      });
      if (items.length > 0) {
        const mapped = items.map((i) => {
          const derivedStock = i.inStock;
          const isLow = derivedStock <= i.minThreshold;
          return {
            id: i.id,
            sku: i.sku,
            name: i.name,
            category: i.category,
            locationId: i.locationId,
            locationName: i.location?.name ?? 'Homestead Storage',
            inStock: Math.round(derivedStock * 100) / 100,
            unit: i.unit,
            minThreshold: i.minThreshold,
            isLowStock: isLow,
            lastUpdated: i.updatedAt.toISOString(),
          };
        });
        return lowStockOnly ? mapped.filter((i) => i.isLowStock) : mapped;
      }
    } catch (err) {
      this.logger.warn(`Prisma getItems fallback: ${err.message}`);
    }
    let result = [...this.memoryItems];
    if (category) {
      result = result.filter((i) => i.category.toLowerCase() === category.toLowerCase());
    }
    if (lowStockOnly) {
      result = result.filter((i) => i.isLowStock);
    }
    return result;
  }

  async getItemById(idOrSku) {
    try {
      const dbItem = await this.prisma.inventoryItem.findFirst({
        where: { OR: [{ id: idOrSku }, { sku: idOrSku }] },
        include: {
          location: true,
          movements: { orderBy: { timestamp: 'desc' }, take: 50 },
        },
      });
      if (dbItem) {
        return {
          id: dbItem.id,
          sku: dbItem.sku,
          name: dbItem.name,
          category: dbItem.category,
          locationId: dbItem.locationId,
          locationName: dbItem.location?.name ?? 'Homestead Storage',
          inStock: Math.round(dbItem.inStock * 100) / 100,
          unit: dbItem.unit,
          minThreshold: dbItem.minThreshold,
          isLowStock: dbItem.inStock <= dbItem.minThreshold,
          lastUpdated: dbItem.updatedAt.toISOString(),
          movements: dbItem.movements.map((m) => ({
            id: m.id,
            itemId: m.itemId,
            sku: dbItem.sku,
            itemName: dbItem.name,
            type: m.type,
            quantityDelta: m.quantityDelta,
            unit: m.unit,
            referenceBatchCode: m.referenceBatchCode || undefined,
            stewardName: m.stewardName,
            notes: m.notes || undefined,
            timestamp: m.timestamp.toISOString(),
          })),
        };
      }
    } catch (err) {
      this.logger.warn(`Prisma getItemById fallback: ${err.message}`);
    }

    const item = this.memoryItems.find((i) => i.id === idOrSku || i.sku === idOrSku);
    if (!item) {
      throw new NotFoundException(`Inventory item with identifier '${idOrSku}' not found`);
    }
    const movements = this.memoryMovements
      .filter((m) => m.itemId === item.id || m.sku === item.sku)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    return { ...item, movements };
  }

  async getMovements(itemId, limit = 50) {
    try {
      const whereClause = itemId ? { itemId } : {};
      const movements = await this.prisma.stockMovement.findMany({
        where: whereClause,
        include: { item: true },
        orderBy: { timestamp: 'desc' },
        take: limit,
      });
      if (movements.length > 0) {
        return movements.map((m) => ({
          id: m.id,
          itemId: m.itemId,
          sku: m.item.sku,
          itemName: m.item.name,
          type: m.type,
          quantityDelta: m.quantityDelta,
          unit: m.unit,
          referenceBatchCode: m.referenceBatchCode || undefined,
          stewardName: m.stewardName,
          notes: m.notes || undefined,
          timestamp: m.timestamp.toISOString(),
        }));
      }
    } catch (err) {
      this.logger.warn(`Prisma getMovements fallback: ${err.message}`);
    }
    let records = [...this.memoryMovements];
    if (itemId) {
      records = records.filter((m) => m.itemId === itemId || m.sku === itemId);
    }
    return records.slice(0, limit);
  }

  async recordMovement(dto) {
    const item = this.memoryItems.find((i) => i.id === dto.itemId || i.sku === dto.sku);
    if (!item) {
      throw new NotFoundException('Inventory item not found for delta recording');
    }
    let delta = dto.quantityDelta;
    const isOutflow = [
      StockMovementType.BATCH_CONSUME_OUT,
      StockMovementType.FEEDING_OUT,
      StockMovementType.MORTALITY_LOSS_OUT,
      StockMovementType.WASTE_OUT,
    ].includes(dto.type);
    if (isOutflow && delta > 0) {
      delta = -Math.abs(delta);
    } else if (dto.type === StockMovementType.PURCHASE_IN || dto.type === StockMovementType.HARVEST_IN) {
      delta = Math.abs(delta);
    }
    const newStock = Math.round((item.inStock + delta) * 100) / 100;
    if (newStock < 0) {
      throw new BadRequestException(
        `Insufficient inventory for '${item.name}'. Available: ${item.inStock} ${item.unit}, attempted deduction: ${Math.abs(delta)} ${item.unit}`,
      );
    }
    item.inStock = newStock;
    item.isLowStock = newStock <= item.minThreshold;
    item.lastUpdated = new Date().toISOString();

    const movement = {
      id: `mov-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      itemId: item.id,
      sku: item.sku,
      itemName: item.name,
      type: dto.type,
      quantityDelta: delta,
      unit: dto.unit || item.unit,
      balanceAfter: newStock,
      referenceBatchCode: dto.referenceBatchCode,
      stewardName: dto.stewardName || 'Vincent',
      notes: dto.notes || `Stock movement logged (${dto.type})`,
      timestamp: new Date().toISOString(),
    };
    this.memoryMovements.unshift(movement);

    try {
      const dbItem = await this.prisma.inventoryItem.findFirst({
        where: { OR: [{ id: item.id }, { sku: item.sku }] },
      });
      if (dbItem) {
        await this.prisma.$transaction([
          this.prisma.stockMovement.create({
            data: {
              itemId: dbItem.id,
              type: dto.type,
              quantityDelta: delta,
              unit: dto.unit || item.unit,
              referenceBatchCode: dto.referenceBatchCode,
              stewardName: dto.stewardName || 'Vincent',
              notes: dto.notes,
            },
          }),
          this.prisma.inventoryItem.update({
            where: { id: dbItem.id },
            data: { inStock: newStock },
          }),
        ]);
      }
    } catch (err) {
      this.logger.warn(`Prisma recordMovement persistence fallback: ${err.message}`);
    }
    return movement;
  }

  async getLowStockAlerts() {
    const items = await this.getItems();
    const lowStock = items.filter((i) => i.isLowStock);
    return {
      alertCount: lowStock.length,
      items: lowStock.map((i) => ({
        id: i.id,
        sku: i.sku,
        name: i.name,
        category: i.category,
        locationName: i.locationName,
        currentStock: i.inStock,
        reorderThreshold: i.minThreshold,
        deficit: Math.round((i.minThreshold - i.inStock) * 100) / 100,
        unit: i.unit,
      })),
    };
  }

  async createItem(dto) {
    const exists = this.memoryItems.some((i) => i.sku === dto.sku);
    if (exists) {
      throw new BadRequestException(`Item with SKU '${dto.sku}' already exists.`);
    }
    const loc = this.memoryLocations.find((l) => l.id === dto.locationId);
    const newItem = {
      id: `inv-${Date.now()}`,
      sku: dto.sku,
      name: dto.name,
      category: dto.category,
      locationId: dto.locationId,
      locationName: loc ? loc.name : 'Homestead Storage',
      inStock: dto.initialStock || 0,
      unit: dto.unit,
      minThreshold: dto.minThreshold,
      isLowStock: (dto.initialStock || 0) <= dto.minThreshold,
      lastUpdated: new Date().toISOString(),
    };
    this.memoryItems.push(newItem);
    if (dto.initialStock && dto.initialStock > 0) {
      this.memoryMovements.unshift({
        id: `mov-${Date.now()}`,
        itemId: newItem.id,
        sku: newItem.sku,
        itemName: newItem.name,
        type: StockMovementType.PURCHASE_IN,
        quantityDelta: dto.initialStock,
        unit: dto.unit,
        balanceAfter: dto.initialStock,
        stewardName: 'Vincent',
        notes: 'Initial inventory item stock creation',
        timestamp: new Date().toISOString(),
      });
    }
    return newItem;
  }

  async recordStockMovement(dto) {
    const delta = dto.quantityDelta;
    const type = dto.type ?? (delta < 0 ? 'FEEDING_OUT' : 'HARVEST_IN');
    if (
      !dto.itemId ||
      !Number.isFinite(delta) ||
      delta === 0 ||
      !Object.values(StockMovementType).includes(type) ||
      (type.endsWith('_OUT') && delta > 0) ||
      (type.endsWith('_IN') && delta < 0)
    ) {
      throw new BadRequestException('Invalid stock movement.');
    }
    return this.prisma.$transaction(async (tx) => {
      const item = await tx.inventoryItem.findUnique({ where: { id: dto.itemId } });
      if (!item) throw new NotFoundException('Inventory item not found.');
      if (dto.unit && dto.unit !== item.unit) throw new BadRequestException('Incorrect stock unit.');
      const updated = await tx.inventoryItem.updateMany({
        where: { id: item.id, ...(delta < 0 && { inStock: { gte: -delta } }) },
        data: { inStock: { increment: delta } },
      });
      if (!updated.count) throw new BadRequestException('Insufficient stock.');
      const movement = await tx.stockMovement.create({
        data: {
          itemId: item.id,
          type,
          unit: item.unit,
          quantityDelta: delta,
          referenceBatchCode: dto.referenceBatchCode,
          stewardName: dto.stewardName || 'Vincent',
          notes: dto.notes,
        },
      });
      const { inStock } = await tx.inventoryItem.findUniqueOrThrow({ where: { id: item.id } });
      return { ...movement, sku: item.sku, itemName: item.name, balanceAfter: inStock };
    });
  }

  async getSummary() {
    const [items, locations, recentMovements] = await Promise.all([
      this.getItems(),
      this.getStorageLocations(),
      this.getMovements(undefined, 5),
    ]);
    const lowStockCount = items.filter((i) => i.isLowStock || i.inStock <= i.minThreshold).length;
    return {
      homestead: "Vincent's Farm (300 m² Master Plan)",
      totalItemsCount: items.length,
      storageLocationsCount: locations.length,
      lowStockAlertsCount: lowStockCount,
      locations,
      recentMovements,
    };
  }
}

export const inventoryService = new InventoryService(defaultPrisma);
export default inventoryService;
