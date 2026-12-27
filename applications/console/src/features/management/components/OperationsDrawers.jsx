import React from 'react';
import { AddCultivationBatchDrawer, RecordCultivationHarvestDrawer } from '@/features/cultivation/index.js';
import { RecordEggHarvestDrawer, LogLivestockFeedDrawer } from '@/features/livestock/index.js';
import { RecordWaterTestDrawer, LogFishFeedingDrawer } from '@/features/aquaculture/index.js';
import { RecordBsfFeedDrawer, RecordMaggotHarvestDrawer, RecordCompostTurnDrawer } from '@/features/circular/index.js';
import { RecordStockMovementDrawer, InventoryLedgerHistoryDrawer } from '@/features/inventory/index.js';
import { ConfigureDispatchPolicyDrawer, ManualTelemetryIngestDrawer } from '@/features/microgrid/index.js';

export default function OperationsDrawers({
  cultivationDrawerOpen,
  closeCultivationDrawer,
  onBatchCreated,
  harvestDrawerOpen,
  closeHarvestDrawer,
  harvestBatch,
  onHarvestLogged,
  eggHarvestDrawerOpen,
  closeEggHarvestDrawer,
  activeLivestockBatch,
  onEggHarvestLogged,
  livestockFeedDrawerOpen,
  closeLivestockFeedDrawer,
  onLivestockFeedLogged,
  waterTestDrawerOpen,
  closeWaterTestDrawer,
  activeAquaPond,
  onWaterTestLogged,
  fishFeedDrawerOpen,
  closeFishFeedDrawer,
  onFishFeedLogged,
  bsfFeedDrawerOpen,
  closeBsfFeedDrawer,
  activeBsfBatch,
  onBsfFeedLogged,
  maggotHarvestDrawerOpen,
  closeMaggotHarvestDrawer,
  onMaggotHarvestLogged,
  compostTurnDrawerOpen,
  closeCompostTurnDrawer,
  activeCompostBatch,
  onCompostTurnLogged,
  stockMovementDrawerOpen,
  closeStockMovementDrawer,
  activeInventoryItem,
  inventoryItems,
  onStockMovementLogged,
  ledgerHistoryDrawerOpen,
  closeLedgerHistoryDrawer,
  dispatchDrawerOpen,
  closeDispatchDrawer,
  onPolicyUpdated,
  manualIngestDrawerOpen,
  closeManualIngestDrawer,
  onTelemetryIngested,
}) {
  return (
    <>
      <AddCultivationBatchDrawer
        open={cultivationDrawerOpen}
        onClose={closeCultivationDrawer}
        onBatchCreated={onBatchCreated}
      />
      <RecordCultivationHarvestDrawer
        open={harvestDrawerOpen}
        onClose={closeHarvestDrawer}
        batch={harvestBatch}
        onHarvestLogged={onHarvestLogged}
      />

      <RecordEggHarvestDrawer
        open={eggHarvestDrawerOpen}
        onClose={closeEggHarvestDrawer}
        batch={activeLivestockBatch}
        onEggHarvestLogged={onEggHarvestLogged}
      />
      <LogLivestockFeedDrawer
        open={livestockFeedDrawerOpen}
        onClose={closeLivestockFeedDrawer}
        batch={activeLivestockBatch}
        onFeedLogged={onLivestockFeedLogged}
      />

      <RecordWaterTestDrawer
        open={waterTestDrawerOpen}
        onClose={closeWaterTestDrawer}
        pond={activeAquaPond}
        onWaterTestLogged={onWaterTestLogged}
      />
      <LogFishFeedingDrawer
        open={fishFeedDrawerOpen}
        onClose={closeFishFeedDrawer}
        pond={activeAquaPond}
        onFeedingLogged={onFishFeedLogged}
      />

      <RecordBsfFeedDrawer
        open={bsfFeedDrawerOpen}
        onClose={closeBsfFeedDrawer}
        batch={activeBsfBatch}
        onFeedLogged={onBsfFeedLogged}
      />
      <RecordMaggotHarvestDrawer
        open={maggotHarvestDrawerOpen}
        onClose={closeMaggotHarvestDrawer}
        batch={activeBsfBatch}
        onHarvestLogged={onMaggotHarvestLogged}
      />
      <RecordCompostTurnDrawer
        open={compostTurnDrawerOpen}
        onClose={closeCompostTurnDrawer}
        batch={activeCompostBatch}
        onTurnLogged={onCompostTurnLogged}
      />

      <RecordStockMovementDrawer
        open={stockMovementDrawerOpen}
        onClose={closeStockMovementDrawer}
        item={activeInventoryItem || inventoryItems[0]}
        items={inventoryItems}
        onMovementLogged={onStockMovementLogged}
      />
      <InventoryLedgerHistoryDrawer
        open={ledgerHistoryDrawerOpen}
        onClose={closeLedgerHistoryDrawer}
        item={activeInventoryItem}
      />

      <ConfigureDispatchPolicyDrawer
        open={dispatchDrawerOpen}
        onClose={closeDispatchDrawer}
        onPolicyUpdated={onPolicyUpdated}
      />
      <ManualTelemetryIngestDrawer
        open={manualIngestDrawerOpen}
        onClose={closeManualIngestDrawer}
        onTelemetryIngested={onTelemetryIngested}
      />
    </>
  );
}
