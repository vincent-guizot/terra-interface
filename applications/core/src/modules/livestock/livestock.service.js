"use strict";

import { BadRequestException, NotFoundException } from '../../common/errors/http-exceptions.js';
import { CANONICAL_LIVESTOCK } from "../../constants/livestock/livestock.constants.js";
import * as prisma_service_1 from "../../prisma/prisma.service.js";
import * as joper_growth_model_1 from "../../constants/livestock/joper-growth.constants.js";
import * as ruminant_paddock_1 from "../../constants/livestock/ruminant-paddock.constants.js";
var LivestockService_1;
let LivestockService = LivestockService_1 = class LivestockService {
  constructor(prisma) {
    this.prisma = prisma;
    this.logger = console;
    this.mortalityLogs = [];
  }
  async getAnimals(breed, housingSystem) {
    try {
      const batches = await this.prisma.batch.findMany({
        where: {
          domain: 'LIVESTOCK',
          status: 'ACTIVE'
        },
        include: {
          zone: true,
          livestockDetail: true
        }
      });
      if (batches.length > 0) {
        return batches.map(b => ({
          id: b.id,
          batchCode: b.batchCode,
          name: b.name,
          breed: b.livestockDetail?.breed || 'Ayam KUB',
          species: b.livestockDetail?.breed.includes('Goat') ? 'Capra hircus' : b.livestockDetail?.breed.includes('Sheep') ? 'Ovis aries' : 'Gallus gallus domesticus',
          zoneCode: b.zone.code,
          zoneName: b.zone.name,
          headCount: Math.round(b.currentQuantity),
          housingSystem: b.livestockDetail?.housingSystem || 'Deep Litter Coop',
          status: b.status,
          primaryOutput: 'Eggs & Manure',
          productionRate: `${b.healthIndex ?? 95}% Flock Vitality`
        }));
      }
    } catch (err) {
      this.logger.warn(`Prisma getAnimals fallback: ${err.message}`);
    }
    let items = [...CANONICAL_LIVESTOCK];
    if (breed) {
      items = items.filter(i => i.breed.toLowerCase().includes(breed.toLowerCase()));
    }
    if (housingSystem) {
      items = items.filter(i => i.housingSystem.toLowerCase().includes(housingSystem.toLowerCase()));
    }
    return items;
  }
  async findLivestockBatch(batchCode) {
    if (typeof batchCode !== 'string' || !batchCode.trim()) throw new BadRequestException('Batch code is required.');
    const batch = await this.prisma.batch.findUnique({ where: { batchCode } });
    if (batch?.domain !== 'LIVESTOCK') throw new NotFoundException('Livestock batch not found.');
    return batch;
  }
  async recordEggHarvest(dto = {}) {
    const { eggsCollected, crackedCount = 0, averageEggWeightGrams = 45.2 } = dto;
    const gradeACount = dto.gradeACount ?? eggsCollected - crackedCount;
    if (!Number.isSafeInteger(eggsCollected) || eggsCollected < 1 ||
        !Number.isSafeInteger(gradeACount) || gradeACount < 0 ||
        !Number.isSafeInteger(crackedCount) || crackedCount < 0 ||
        gradeACount + crackedCount > eggsCollected ||
        !Number.isFinite(averageEggWeightGrams) || averageEggWeightGrams <= 0) {
      throw new BadRequestException('Provide a valid egg count, grading totals, and average weight.');
    }
    const batch = await this.findLivestockBatch(dto.batchCode);
    const totalHens = dto.totalHens ?? batch.currentQuantity;
    if (!Number.isSafeInteger(totalHens) || totalHens < 1) throw new BadRequestException('Active hen count must be a positive integer.');
    const henDayProductionPercent = Math.round(eggsCollected / totalHens * 1000) / 10;
    const totalWeightKg = Number((eggsCollected * averageEggWeightGrams / 1000).toFixed(2));
    const notes = typeof dto.notes === 'string' ? dto.notes.trim() : '';
    const data = { eggsCollected, gradeACount, crackedCount, totalHens, henDayProductionPercent, averageEggWeightGrams, totalWeightKg, notes };
    return this.prisma.$transaction(async tx => {
      const output = await tx.batchOutput.create({ data: {
        batchId: batch.id, productName: 'Fresh Pastured Eggs', quantity: eggsCollected, measurementUnit: 'pcs',
        qualityGrade: gradeACount === eggsCollected ? 'Grade A' : 'Mixed',
        destination: 'Homestead Pantry / Daily Kitchen', notes
      } });
      const event = await tx.batchEvent.create({ data: {
        batchId: batch.id, eventType: 'EGG_HARVEST', data: { ...data, outputId: output.id }
      } });
      return { id: event.id, batchCode: batch.batchCode, date: event.timestamp, ...data };
    });
  }
  async recordFeeding(dto = {}) {
    const { quantityKg, circularPortionPercent = 50, feedTime = 'Ration' } = dto;
    const feedType = typeof dto.feedType === 'string' ? dto.feedType.trim() : '';
    if (!feedType || !Number.isFinite(quantityKg) || quantityKg <= 0 ||
        !Number.isFinite(circularPortionPercent) || circularPortionPercent < 0 || circularPortionPercent > 100 ||
        typeof feedTime !== 'string' || !feedTime.trim()) {
      throw new BadRequestException('Provide a feed type, positive quantity, feeding window, and circular percentage from 0 to 100.');
    }
    const batch = await this.findLivestockBatch(dto.batchCode);
    const notes = typeof dto.notes === 'string' ? dto.notes.trim() : '';
    const data = { feedType, quantityKg, circularPortionPercent, feedTime, notes };
    const event = await this.prisma.batchEvent.create({ data: { batchId: batch.id, eventType: 'FEEDING', data } });
    return { id: event.id, batchCode: batch.batchCode, fedAt: event.timestamp, ...data };
  }
  async recordMortality(dto) {
    const record = {
      id: `mort-${Date.now()}`,
      batchCode: dto.batchCode,
      occurredAt: new Date().toISOString(),
      count: dto.count,
      suspectedCause: dto.suspectedCause,
      disposalMethod: dto.disposalMethod || 'Bokashi Deep Pit',
      notes: dto.notes
    };
    this.mortalityLogs.unshift(record);
    try {
      const batch = await this.prisma.batch.findUnique({
        where: {
          batchCode: dto.batchCode
        }
      });
      if (batch) {
        await this.prisma.batch.update({
          where: {
            id: batch.id
          },
          data: {
            currentQuantity: Math.max(0, batch.currentQuantity - dto.count)
          }
        });
      }
    } catch (err) {
      this.logger.warn(`Prisma recordMortality deduction fallback: ${err.message}`);
    }
    return record;
  }
  async getEggHarvestLogs() {
    const events = await this.prisma.batchEvent.findMany({
      where: { eventType: 'EGG_HARVEST', batch: { domain: 'LIVESTOCK' } },
      include: { batch: { select: { batchCode: true } } },
      orderBy: { timestamp: 'desc' }
    });
    return events.map(event => {
      const { outputId, ...data } = event.data;
      return { ...data, id: event.id, date: event.timestamp, batchCode: event.batch.batchCode };
    });
  }
  getGrowthBenchmarks() {
    return joper_growth_model_1.joperStandardBenchmarks;
  }
  getPaddockPlan() {
    return ruminant_paddock_1.activePaddockPlan;
  }
  async getLivestockSummary() {
    return {
      homestead: "Vincent's Farm (300 m² Master Plan)",
      facilities: {
        chickenCoop: {
          id: 'FAC-CHK-01',
          name: 'Chicken Coop (Standalone Poultry)',
          cohorts: [{
            breed: 'Ayam KUB',
            count: 24,
            yield: '21 eggs/day',
            health: 'Excellent'
          }, {
            breed: 'Joper (Jawa Super)',
            count: 30,
            yield: 'Pastured Meat',
            health: 'Healthy'
          }],
          eggProductionToday: 21,
          feedIntakeKgToday: 4.8
        },
        goatBarn: {
          id: 'FAC-GT-01',
          name: 'Goat Barn (Standalone Elevated)',
          cohorts: [{
            breed: 'Kambing Boer / PE Cross',
            count: 4,
            purpose: 'Dairy & Forage Clearing',
            health: 'Vibrant'
          }],
          forageIntakeKgToday: 12.0
        },
        sheepBarn: {
          id: 'FAC-SHP-01',
          name: 'Sheep Barn (Standalone Elevated)',
          cohorts: [{
            breed: 'Domba Garut Silangan',
            count: 4,
            purpose: 'Grassland Regeneration',
            health: 'Excellent'
          }],
          grassIntakeKgToday: 10.5
        }
      },
      mortalityRate: 0.0,
      feedConversionEfficiency: 'Optimal'
    };
  }
};
export { LivestockService };
export default new LivestockService(prisma_service_1.prisma);
