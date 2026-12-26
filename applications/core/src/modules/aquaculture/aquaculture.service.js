"use strict";

import telemetry from './tilapia-telemetry.service.js';
import { BadRequestException, NotFoundException } from '../../common/errors/http-exceptions.js';
import { CANONICAL_PONDS } from "../../constants/aquaculture/aquaculture.constants.js";
import * as prisma_service_1 from "../../prisma/prisma.service.js";
import * as catfish_schedule_1 from "../../constants/aquaculture/catfish-schedule.constants.js";
import catfishAerationSchedule from '../../constants/aquaculture/catfish-schedule.constants.js';
var AquacultureService_1;
let AquacultureService = AquacultureService_1 = class AquacultureService {
  constructor(prisma, telemetryService = telemetry) {
    this.prisma = prisma;
    this.telemetryService = telemetryService;
    this.logger = console;
  }
  async getPonds() {
    try {
      const batches = await this.prisma.batch.findMany({
        where: {
          domain: 'AQUACULTURE',
          status: 'ACTIVE'
        },
        include: {
          zone: true,
          aquacultureDetail: true,
          events: { where: { eventType: 'WATER_TEST' }, orderBy: { timestamp: 'desc' }, take: 1 }
        }
      });
      if (batches.length > 0) {
        return batches.map(b => {
          const volLiters = (b.aquacultureDetail?.pondVolumeM3 || 4) * 1000;
          const avgWeightGrams = 440;
          const totalBiomassKg = Number((b.currentQuantity * avgWeightGrams / 1000).toFixed(1));
          const densityKgM3 = Number((totalBiomassKg / (b.aquacultureDetail?.pondVolumeM3 || 4)).toFixed(1));
          return {
            id: b.id,
            pondCode: b.batchCode,
            name: b.name,
            species: b.aquacultureDetail?.species || 'Nile Tilapia',
            volumeLiters: volLiters,
            currentStockCount: Math.round(b.currentQuantity),
            averageWeightGrams: avgWeightGrams,
            totalBiomassKg,
            stockingDensityKgM3: densityKgM3,
            waterQuality: b.events[0] ? {
              ...b.events[0].data, status: b.events[0].data.evaluation?.status
            } : null,
            feedingProtocol: 'Pellets & Duckweed'
          };
        });
      }
    } catch (err) {
      this.logger.warn(`Prisma getPonds fallback: ${err.message}`);
    }
    return CANONICAL_PONDS;
  }
  async findPond(pondId) {
    if (typeof pondId !== 'string' || !pondId.trim()) throw new BadRequestException('Pond ID is required.');
    const batch = await this.prisma.batch.findFirst({
      where: { domain: 'AQUACULTURE', OR: [{ id: pondId }, { batchCode: pondId }] }
    });
    if (!batch) throw new NotFoundException('Aquaculture batch not found.');
    return batch;
  }
  async recordWaterTest(dto = {}) {
    const { dissolvedOxygenMgL, pH, waterTempC, ammoniaPpm, nitritePpm = 0, nitratePpm } = dto;
    const nonnegative = [dissolvedOxygenMgL, ammoniaPpm, nitritePpm, ...(nitratePpm === undefined ? [] : [nitratePpm])];
    if (nonnegative.some(value => !Number.isFinite(value) || value < 0) ||
        !Number.isFinite(pH) || pH < 0 || pH > 14 || !Number.isFinite(waterTempC) || waterTempC < 0) {
      throw new BadRequestException('Provide valid water readings and a pH between 0 and 14.');
    }
    const batch = await this.findPond(dto.pondId);
    const evaluation = this.telemetryService.evaluateWaterQuality({ dissolvedOxygenMgL, pH, waterTempC, ammoniaPpm });
    const data = {
      dissolvedOxygenMgL, pH, waterTempC, ammoniaPpm, nitritePpm,
      ...(nitratePpm !== undefined && { nitratePpm }),
      evaluation: { ...evaluation, evaluatedAt: evaluation.evaluatedAt.toISOString() },
      notes: typeof dto.notes === 'string' ? dto.notes.trim() : ''
    };
    const event = await this.prisma.batchEvent.create({ data: { batchId: batch.id, eventType: 'WATER_TEST', data } });
    return { ...data, id: event.id, pondId: batch.id, testedAt: event.timestamp };
  }
  async recordFeeding(dto = {}) {
    const { amountGrams, waterTemperatureC = 26.5, feedingBehavior = 'Aggressive' } = dto;
    const feedType = typeof dto.feedType === 'string' ? dto.feedType.trim() : '';
    if (!feedType || !Number.isFinite(amountGrams) || amountGrams <= 0 ||
        !Number.isFinite(waterTemperatureC) || waterTemperatureC < 0 || typeof feedingBehavior !== 'string') {
      throw new BadRequestException('Provide a feed type, positive amount, and valid water temperature.');
    }
    const batch = await this.findPond(dto.pondId);
    const data = {
      feedType, amountGrams, waterTemperatureC, feedingBehavior,
      notes: typeof dto.notes === 'string' ? dto.notes.trim() : ''
    };
    const event = await this.prisma.batchEvent.create({ data: { batchId: batch.id, eventType: 'FEEDING', data } });
    return { ...data, id: event.id, pondId: batch.id, fedAt: event.timestamp };
  }
  async getPondEvents(eventType, pondId) {
    const batch = pondId === undefined ? null : await this.findPond(pondId);
    return this.prisma.batchEvent.findMany({
      where: { eventType, batch: { domain: 'AQUACULTURE' }, ...(batch && { batchId: batch.id }) },
      orderBy: { timestamp: 'desc' }
    });
  }
  async getWaterQuality(pondId) {
    return (await this.getPondEvents('WATER_TEST', pondId)).map(event => ({
      ...event.data, id: event.id, pondId: event.batchId, testedAt: event.timestamp
    }));
  }
  async getFishFeedLogs(pondId) {
    return (await this.getPondEvents('FEEDING', pondId)).map(event => ({
      ...event.data, id: event.id, pondId: event.batchId, fedAt: event.timestamp
    }));
  }
  getAerationSchedule() {
    return catfish_schedule_1.catfishAerationSchedule;
  }
  async getSummary() {
    const ponds = await this.getPonds();
    return {
      homestead: "Vincent's Farm (300 m² Master Plan)",
      totalPonds: ponds.length,
      activeBiomassKg: ponds.reduce((acc, p) => acc + (p.totalBiomassKg || 0), 0),
      ponds,
      aerationSchedule: catfishAerationSchedule
    };
  }
};
export { AquacultureService };
export default new AquacultureService(prisma_service_1.prisma);
