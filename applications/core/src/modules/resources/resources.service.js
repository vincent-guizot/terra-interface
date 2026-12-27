import prisma from '../../prisma/prisma.service.js';
import { CANONICAL_RESOURCE_FLOWS, CANONICAL_RESOURCES_DATA } from '../../constants/resources.constants.js';

export { CANONICAL_RESOURCE_FLOWS, CANONICAL_RESOURCES_DATA };

export class ResourcesService {
  constructor(db = prisma) {
    this.prisma = db;
    this.flows = [...CANONICAL_RESOURCE_FLOWS];
    this.resources = { ...CANONICAL_RESOURCES_DATA };
  }

  async getResourcesOverview() {
    let energy = this.resources.energy;
    let water = this.resources.water;

    try {
      const [energyNode, waterNode] = await Promise.all([
        this.prisma.energyNode.findFirst({ orderBy: { updatedAt: 'desc' } }),
        this.prisma.waterNode.findFirst({ orderBy: { updatedAt: 'desc' } }),
      ]);
      if (energyNode) {
        energy = {
          ...energy,
          solarGenerationKw: energyNode.solarKw,
          batterySoCPercent: energyNode.batterySocPct,
          inverterLoadWatts: energyNode.inverterPowerWatt,
          gridDrawWatts: energyNode.gridDrawWatt,
          source: 'DATABASE',
        };
      }
      if (waterNode) {
        water = {
          ...water,
          cisternLevelPercent: waterNode.cisternLevelPct,
          storedLiters: waterNode.currentVolumeL,
          totalCapacityLiters: waterNode.totalCapacityL,
          dailyConsumptionLiters: waterNode.dailyUsageL,
          source: 'DATABASE',
        };
      }
    } catch {
      // Fallback to canonical resources snapshot when DB is unavailable
    }

    const activeFlows = await this.getResourceFlows();
    return {
      homestead: "Vincent's Farm (300 m² Master Plan)",
      energy,
      water,
      circular: this.resources.circular,
      activeFlowsCount: activeFlows.length,
      calculatedAt: new Date().toISOString(),
    };
  }

  async getResourceFlows(category, flowType) {
    let result = [...this.flows];

    try {
      const [dbFlows, zones] = await Promise.all([
        this.prisma.resourceFlowLog.findMany({ orderBy: { timestamp: 'desc' }, take: 100 }),
        this.prisma.zone.findMany({ select: { id: true, code: true, name: true } }),
      ]);
      if (dbFlows.length > 0) {
        const zoneMap = new Map(zones.map((z) => [z.id, `${z.code}: ${z.name}`]));
        result = dbFlows.map((f) => ({
          id: f.id,
          source: zoneMap.get(f.sourceZoneId) || f.sourceZoneId,
          destination: zoneMap.get(f.destinationZoneId) || f.destinationZoneId,
          category: f.resourceType,
          material: f.resourceType,
          plannedQuantity: f.plannedQuantity,
          actualQuantity: f.actualQuantity,
          quantity: f.actualQuantity,
          unit: f.measurementUnit,
          flowType: f.actualQuantity > 0 ? 'ACTUAL' : 'PLANNED',
          circularityScore: f.circularityScore,
          stewardName: f.stewardName,
          timestamp: f.timestamp.toISOString(),
          status: 'RECORDED',
        }));
      }
    } catch {
      // Fallback to canonical resource flows
    }

    if (category) {
      result = result.filter((f) => String(f.category || '').toLowerCase().includes(category.toLowerCase()));
    }
    if (flowType) {
      result = result.filter((f) => String(f.flowType || '').toLowerCase() === flowType.toLowerCase());
    }
    return result;
  }

  async getFlowById(id) {
    try {
      const dbFlow = await this.prisma.resourceFlowLog.findUnique({ where: { id } });
      if (dbFlow) return dbFlow;
    } catch {
      // Fallback to canonical resource flows
    }
    return this.flows.find((f) => f.id === id) || null;
  }
}

export default new ResourcesService();
