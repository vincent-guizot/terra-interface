import prisma from '../../prisma/prisma.service.js';
import { HOMESTEAD_METADATA } from '../../constants/homestead.constants.js';

export class HomesteadsRepository {
  async getProfile() {
    try {
      const homestead = await prisma.homestead.findFirst();
      if (homestead) return homestead;
    } catch {
      // Fallback to canonical metadata when DB table is unavailable
    }
    return {
      id: HOMESTEAD_METADATA.ID,
      name: HOMESTEAD_METADATA.NAME,
      totalAreaSqm: HOMESTEAD_METADATA.TOTAL_AREA_SQM,
      dimensions: HOMESTEAD_METADATA.DIMENSIONS,
      location: HOMESTEAD_METADATA.LOCATION,
      climateType: HOMESTEAD_METADATA.CLIMATE,
      stewardName: HOMESTEAD_METADATA.STEWARD,
      targetCircularity: HOMESTEAD_METADATA.TARGET_CIRCULARITY,
    };
  }

  async getAutonomy() {
    return {
      overallAutonomyPercent: 94.2,
      foodSelfSufficiencyPercent: 86.4,
      cleanEnergyIndependencePercent: 100.0,
      waterCircularReservePercent: 92.5,
      biomassRetentionRatePercent: 98.2,
      activeAlarms: 0,
      lastUpdated: new Date().toISOString(),
    };
  }
}

export default new HomesteadsRepository();
