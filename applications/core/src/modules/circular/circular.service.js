import { StockMovementType } from '@prisma/client';
import { BadRequestException, NotFoundException } from '../../common/errors/http-exceptions.js';
import { CANONICAL_COMPOST_BATCHES } from '../../constants/circular/circular.constants.js';
import { prisma as defaultPrisma } from '../../prisma/prisma.service.js';
import { inventoryService as defaultInventoryService } from '../inventory/inventory.service.js';
import { activeBsfTrays } from '../../constants/circular/bsf-bioconversion.constants.js';
import { bokashiThermophilicProfile } from '../../constants/circular/bokashi-temperature.constants.js';
import { computeCircularityScore } from './circularity-index.calculator.js';
import { biocharActivationStandards } from '../../constants/circular/biochar-activation.constants.js';
import defaultMaggotHarvestService from './maggot-harvest.service.js';

export class CircularService {
  constructor(
    prisma = defaultPrisma,
    maggotHarvestService = defaultMaggotHarvestService,
    inventoryService = defaultInventoryService,
  ) {
    this.prisma = prisma;
    this.maggotHarvestService = maggotHarvestService;
    this.inventoryService = inventoryService;
    this.logger = console;
    this.bsfTrays = [...activeBsfTrays];
    this.compostBatches = [...CANONICAL_COMPOST_BATCHES];
    this.tempLogs = [...bokashiThermophilicProfile];
    this.harvestRecords = [];
  }

  async getCircularOverview() {
    const [trays, compost] = await Promise.all([this.getBsfTrays(), this.getCompostBatches()]);
    const totalInputBsfKg = trays.reduce((acc, t) => acc + (t.inputFeedKg || 0), 0);
    const metrics = this.getCircularityMetrics();
    return {
      activeBsfTraysCount: trays.length,
      totalBsfBiomassDigestingKg: totalInputBsfKg,
      dailyLiveProteinYieldKg: 1.8,
      compostBaysActive: compost.length,
      totalMatureHumusReadyKg: 480.0,
      circularityScorePercent: metrics.circularityScorePercent,
      closedLoopTarget: '>= 95.0%',
      bioconversionEfficiency: '16.0% - 18.0% waste-to-protein conversion',
    };
  }

  async getBsfTrays() {
    try {
      const batches = await this.prisma.batch.findMany({
        where: { domain: 'CIRCULAR', status: 'ACTIVE', bsfDetail: { isNot: null } },
        include: { bsfDetail: true, zone: true },
        orderBy: { startDate: 'desc' },
      });
      if (batches.length > 0) {
        return batches.map((b) => ({
          id: b.id,
          trayId: b.batchCode,
          batchCode: b.batchCode,
          name: b.name,
          substrateType: b.bsfDetail.substrateType,
          inputFeedKg: b.bsfDetail.substrateWeightKg,
          larvaeAgeDays: b.bsfDetail.larvaeAgeDays ?? 10,
          expectedPrepupaeKg: b.bsfDetail.expectedYieldKg ?? Number((b.bsfDetail.substrateWeightKg * 0.17).toFixed(2)),
          status: b.status,
          zoneName: b.zone?.name ?? 'BSF / Maggot House',
        }));
      }
    } catch {
      // Fallback to canonical BSF trays
    }
    return this.bsfTrays;
  }

  async findCircularBatch(batchCode, detail) {
    if (typeof batchCode !== 'string' || !batchCode.trim()) {
      throw new BadRequestException('Batch code is required.');
    }
    const batch = await this.prisma.batch.findUnique({
      where: { batchCode },
      include: { zone: true, [detail]: true },
    });
    if (batch?.domain !== 'CIRCULAR' || !batch[detail]) {
      throw new NotFoundException('Circular batch not found for this action.');
    }
    return batch;
  }

  async recordBsfFeed(dto = {}) {
    const { trayId, organicScrapType, feedWeightKg, moisturePercent = 68, temperatureC = 36, notes = '' } = dto;
    if (
      !trayId ||
      !organicScrapType ||
      !Number.isFinite(feedWeightKg) ||
      feedWeightKg <= 0 ||
      !Number.isFinite(moisturePercent) ||
      moisturePercent < 0 ||
      moisturePercent > 100 ||
      !Number.isFinite(temperatureC) ||
      temperatureC <= 0
    ) {
      throw new BadRequestException('Provide a tray, substrate, positive feed weight and valid readings.');
    }
    const batch = await this.findCircularBatch(dto.batchCode, 'bsfDetail');
    const event = await this.prisma.$transaction(async (tx) => {
      await tx.bsfBatchDetail.update({
        where: { batchId: batch.id },
        data: {
          substrateType: organicScrapType,
          substrateWeightKg: { increment: feedWeightKg },
        },
      });
      return tx.batchEvent.create({
        data: {
          batchId: batch.id,
          eventType: 'BSF_FEED_INTAKE',
          data: { trayId, scrapType: organicScrapType, weightKg: feedWeightKg, moisturePercent, temperatureC, notes },
        },
      });
    });
    return { message: 'BSF feed intake recorded', event };
  }

  async recordMaggotHarvest(dto = {}) {
    const { trayId, prepupaeYieldKg: yieldKg, frassYieldKg: frassKg, notes = '' } = dto;
    if (!trayId || !Number.isFinite(yieldKg) || yieldKg <= 0 || !Number.isFinite(frassKg) || frassKg < 0) {
      throw new BadRequestException('Provide a tray, positive prepupae yield and nonnegative frass yield.');
    }
    const harvestRecord = this.maggotHarvestService.logDailyHarvest(trayId, yieldKg, frassKg);
    const poultry = dto.allocatedToPoultryKg ?? harvestRecord.allocatedToPoultryKg;
    const tilapia = dto.allocatedToTilapiaKg ?? harvestRecord.allocatedToTilapiaKg;
    if (![poultry, tilapia].every((value) => Number.isFinite(value) && value >= 0) || poultry + tilapia > yieldKg + 1e-8) {
      throw new BadRequestException('Feed allocations must not exceed the prepupae yield.');
    }
    Object.assign(harvestRecord, { allocatedToPoultryKg: poultry, allocatedToTilapiaKg: tilapia });
    const batch = await this.findCircularBatch(dto.batchCode, 'bsfDetail');
    await this.prisma.$transaction(async (tx) => {
      const item = await tx.inventoryItem.findFirst({
        where: { homesteadId: batch.zone.homesteadId, sku: 'SKU-BSF-01', unit: 'kg' },
      });
      if (!item) {
        throw new BadRequestException('Configure the kg inventory item SKU-BSF-01 for this farm before harvesting.');
      }
      const output = await tx.batchOutput.create({
        data: {
          batchId: batch.id,
          productName: item.name,
          quantity: yieldKg,
          measurementUnit: 'kg',
          destination: item.locationId ? 'Feed storage' : undefined,
          notes,
        },
      });
      if (frassKg > 0) {
        await tx.batchOutput.create({
          data: {
            batchId: batch.id,
            productName: 'Insect Frass Bio-fertilizer',
            quantity: frassKg,
            measurementUnit: 'kg',
          },
        });
      }
      await tx.stockMovement.create({
        data: {
          itemId: item.id,
          batchOutputId: output.id,
          referenceBatchCode: batch.batchCode,
          type: 'HARVEST_IN',
          quantityDelta: yieldKg,
          unit: 'kg',
        },
      });
      await tx.inventoryItem.update({ where: { id: item.id }, data: { inStock: { increment: yieldKg } } });
      await tx.batchEvent.create({
        data: { batchId: batch.id, eventType: 'BSF_HARVEST', data: harvestRecord },
      });
    });
    return { message: 'Maggot harvest recorded', harvestRecord };
  }

  async getCompostBatches() {
    try {
      const batches = await this.prisma.batch.findMany({
        where: { domain: 'CIRCULAR', status: 'ACTIVE', compostDetail: { isNot: null } },
        include: { compostDetail: true, zone: true },
        orderBy: { startDate: 'desc' },
      });
      if (batches.length > 0) {
        return batches.map((b) => ({
          id: b.id,
          batchCode: b.batchCode,
          name: b.name,
          bayNumber: b.compostDetail.bayNumber,
          turnCount: b.compostDetail.turnCount,
          peakTempC: b.compostDetail.peakTempC ?? 60,
          carbonNitrogenRatio: b.compostDetail.cnRatio ?? 28,
          maturityStage: b.compostDetail.turnCount >= 4 ? 'Curing' : 'Thermophilic',
          status: b.status,
          zoneName: b.zone?.name ?? 'Compost Bay',
        }));
      }
    } catch {
      // Fallback to canonical compost batches
    }
    return this.compostBatches;
  }

  async recordCompostTurn(dto = {}) {
    const {
      turnCount,
      coreTempC,
      edgeTempC,
      ambientTempC,
      moisturePercent,
      biocharAddedKg = 0,
      waterAddedLiters = 0,
      notes = '',
    } = dto;
    if (
      !Number.isSafeInteger(turnCount) ||
      turnCount < 1 ||
      !Number.isFinite(coreTempC) ||
      coreTempC <= 0 ||
      ![edgeTempC, ambientTempC, biocharAddedKg, waterAddedLiters].every((value) => Number.isFinite(value) && value >= 0) ||
      !Number.isFinite(moisturePercent) ||
      moisturePercent < 0 ||
      moisturePercent > 100
    ) {
      throw new BadRequestException('Provide a positive turn number, valid temperatures, and moisture from 0 to 100.');
    }
    const batch = await this.findCircularBatch(dto.batchCode, 'compostDetail');
    let phase = 'Mesophilic';
    if (coreTempC >= 55 && coreTempC <= 68) phase = 'Thermophilic (Active Pasteurization)';
    else if (coreTempC >= 40) phase = 'Cooling';
    else if (turnCount >= 4) phase = 'Curing';

    const readings = {
      bayNumber: batch.compostDetail.bayNumber,
      coreTempC,
      edgeTempC,
      ambientTempC,
      turnCount,
      moisturePercent,
      phase,
      biocharAddedKg,
      waterAddedLiters,
      notes,
    };
    await this.prisma.$transaction(async (tx) => {
      const updated = await tx.compostBatchDetail.updateMany({
        where: { batchId: batch.id, turnCount: { lt: turnCount } },
        data: { turnCount },
      });
      if (!updated.count) throw new BadRequestException('Turn number must exceed the last recorded turn.');
      await tx.compostBatchDetail.updateMany({
        where: { batchId: batch.id, OR: [{ peakTempC: null }, { peakTempC: { lt: coreTempC } }] },
        data: { peakTempC: coreTempC },
      });
      await tx.batchEvent.create({ data: { batchId: batch.id, eventType: 'COMPOST_TURN', data: readings } });
    });
    return { message: 'Compost turn recorded', tempLog: { ...readings, microbialPhase: phase }, batchStatus: { turnCount } };
  }

  async recordCompostHarvest(dto) {
    const batch = this.compostBatches.find((b) => b.batchCode === dto.batchCode || b.bayNumber === dto.bayNumber);
    if (batch) {
      batch.maturityIndex = 100;
      batch.maturityStage = 'Fully Cured & Screened Humus';
    }
    try {
      await this.inventoryService.recordMovement({
        sku: 'SKU-FER-01',
        type: StockMovementType.HARVEST_IN,
        quantityDelta: dto.curedHumusKg,
        unit: 'kg',
        referenceBatchCode: dto.batchCode,
        stewardName: 'Vincent',
        notes: `Cured mature bokashi humus harvested from ${dto.bayNumber} -> ${dto.destination || 'Zone 4 Keyhole Beds'}`,
      });
    } catch (err) {
      this.logger.warn(`Auto inventory intake for mature humus fallback: ${err.message}`);
    }
    try {
      const dbBatch = await this.prisma.batch.findUnique({ where: { batchCode: dto.batchCode } });
      if (dbBatch) {
        await this.prisma.batchOutput.create({
          data: {
            batchId: dbBatch.id,
            productName: 'Bokashi Thermophilic Compost Humus',
            quantity: dto.curedHumusKg,
            measurementUnit: 'kg',
            qualityGrade: 'Premium Cured Humus',
            destination: dto.destination || 'Zone 4 Permaculture Raised Beds',
            notes: dto.notes || `Solvita maturity score: ${dto.curedMaturityScore || 96}%`,
          },
        });
      }
    } catch (err) {
      this.logger.warn(`Prisma recordCompostHarvest fallback: ${err.message}`);
    }
    return {
      message: `Harvested ${dto.curedHumusKg} kg cured humus from ${dto.bayNumber}`,
      batchStatus: batch,
    };
  }

  getCircularityMetrics() {
    return computeCircularityScore({
      totalWasteGeneratedKg: 29.5,
      divertedToBsfKg: 15.0,
      divertedToCompostKg: 10.5,
      divertedToMulchKg: 3.0,
      externalLandfillKg: 1.0,
    });
  }

  getBiocharQuenchBatch() {
    return biocharActivationStandards;
  }

  async getThermophilicProfile() {
    return this.tempLogs;
  }
}

export default new CircularService(defaultPrisma, defaultMaggotHarvestService, defaultInventoryService);
