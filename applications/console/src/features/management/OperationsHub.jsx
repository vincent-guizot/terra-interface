import { getStatusColor } from "@/helpers/presentation.js";
import { useQuery } from '@tanstack/react-query';
import { ApiClient } from '../../services/apiClient.js';
import { Link } from 'react-router-dom';
import { PATHS } from '../../app/router/paths.js';
import React, { useState } from 'react';
import Head from '../../components/shared/PageHead.jsx';
import { Box, Typography, Paper, Chip, Button, Grid, TextField, InputAdornment, IconButton, Divider, Drawer, Dialog, DialogTitle, DialogContent, DialogActions, MenuItem, Snackbar, Alert } from '@mui/material';
import { Grass, Pets, SetMeal, Loop, Inventory2Outlined, Bolt, SettingsSuggest, Search, Add, FilterList, Close, Spa, Egg, Opacity, RestaurantMenu } from '@mui/icons-material';
import { initialProductionConfig, initialInventoryData, initialEnergyWaterData } from '../../data/operations/index.js';
import { AddCultivationBatchDrawer, RecordCultivationHarvestDrawer } from '../cultivation/index.js';
import { RecordEggHarvestDrawer, LogLivestockFeedDrawer } from '../livestock/index.js';
import { RecordWaterTestDrawer, LogFishFeedingDrawer } from '../aquaculture/index.js';
import { RecordBsfFeedDrawer, RecordMaggotHarvestDrawer, RecordCompostTurnDrawer } from '../circular/index.js';
import { RecordStockMovementDrawer, InventoryLedgerHistoryDrawer } from '../inventory/index.js';
import { ConfigureDispatchPolicyDrawer, ManualTelemetryIngestDrawer } from '../microgrid/index.js';
import { CultivationTab, LivestockTab, AquacultureTab, CircularTab, InventoryTab, EnergyWaterTab, ConfigTab } from '../../components/operations/index.js';
function formatLivestockBatch(batch) {
  const history = batch.events.flatMap(event => {
    const { quantityKg, feedType, eggsCollected, henDayProductionPercent, notes } = event.data ?? {};
    let action;
    if (event.eventType === 'FEEDING' && Number.isFinite(quantityKg)) {
      action = `Feed Ration: ${quantityKg} kg ${feedType}`;
    } else if (event.eventType === 'EGG_HARVEST' && Number.isFinite(eggsCollected)) {
      action = `Egg Harvest: ${eggsCollected} eggs (${henDayProductionPercent}% HDP)`;
    } else {
      return [];
    }
    return [{ id: event.id, date: event.timestamp.slice(0, 10), action, user: event.recordedBy, notes }];
  });
  return {
    id: batch.id, code: batch.batchCode, name: batch.name, status: batch.status,
    currentCount: batch.currentQuantity, unit: batch.measurementUnit, zone: batch.zone.name,
    breed: batch.livestockDetail?.breed ?? '—',
    housingSystem: batch.livestockDetail?.housingSystem ?? '',
    startDate: batch.startDate.slice(0, 10), expectedEndDate: batch.expectedEndDate?.slice(0, 10) ?? '—',
    history
  };
}

function formatAquacultureBatch(batch, waterQuality) {
  const water = waterQuality ?? batch.events.find(event => event.eventType === 'WATER_TEST')?.data;
  const feed = batch.events.find(event => event.eventType === 'FEEDING' && Number.isFinite(event.data?.amountGrams))?.data;
  const history = batch.events.flatMap(event => {
    const { pH, dissolvedOxygenMgL, amountGrams, feedType, notes } = event.data ?? {};
    const action = event.eventType === 'WATER_TEST'
      ? `Water Test: pH ${pH} · DO ${dissolvedOxygenMgL} mg/L`
      : event.eventType === 'FEEDING' && Number.isFinite(amountGrams)
        ? `Fish Feeding: ${amountGrams} g ${feedType}` : null;
    return action ? [{ id: event.id, date: event.timestamp.slice(0, 10), action, user: event.recordedBy, notes }] : [];
  });
  return {
    id: batch.id, code: batch.batchCode, name: batch.name, status: batch.status,
    currentCount: batch.currentQuantity, unit: batch.measurementUnit, pondName: batch.zone.name, zone: batch.zone.name,
    species: batch.aquacultureDetail?.species, startDate: batch.startDate.slice(0, 10),
    expectedEndDate: batch.expectedEndDate?.slice(0, 10) ?? '—', waterQualityLog: water,
    feedingSchedule: feed ? `${feed.amountGrams} g ${feed.feedType}` : 'No feeding logged', history
  };
}

export default function OperationsHub({
  forcedTab = null
}) {
  const activeModule = forcedTab || 'cultivation';
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  // Data States
  const [config, setConfig] = useState(initialProductionConfig);
  const cultivationQuery = useQuery({
    queryKey: ['cultivation-batches'],
    queryFn: () => ApiClient.get('/universal-batches', { domain: 'CULTIVATION' }),
    enabled: activeModule === 'cultivation'
  });
  const cultivation = { batches: (cultivationQuery.data ?? []).map(batch => ({
    ...batch, code: batch.batchCode, plantName: batch.productDefinition?.name,
    homesteadId: batch.zone.homesteadId, zone: batch.zone.name,
    unit: batch.measurementUnit, startDate: batch.startDate.slice(0, 10),
    expectedEndDate: batch.expectedEndDate?.slice(0, 10) ?? '—',
    harvests: batch.outputs.map(output => ({
      id: output.id, date: output.harvestDate.slice(0, 10), quantity: output.quantity,
      unit: output.measurementUnit, grade: output.qualityGrade, steward: output.stewardName
    })),
    history: batch.auditLogs.map(log => ({
      id: log.id, date: log.timestamp.slice(0, 10), action: log.action, user: log.performedBy
    }))
  })) };
  const livestockQuery = useQuery({
    queryKey: ['livestock-batches'],
    queryFn: () => ApiClient.get('/universal-batches', { domain: 'LIVESTOCK' }),
    enabled: activeModule === 'livestock'
  });
  const livestock = { batches: (livestockQuery.data ?? []).map(formatLivestockBatch) };
  const aquacultureQuery = useQuery({
    queryKey: ['aquaculture-batches'],
    queryFn: async () => {
      const [batches, ponds] = await Promise.all([
        ApiClient.get('/universal-batches', { domain: 'AQUACULTURE' }),
        ApiClient.get('/aquaculture/ponds')
      ]);
      const waterByBatch = new Map(ponds.map(pond => [pond.id, pond.waterQuality]));
      return batches.map(batch => formatAquacultureBatch(batch, waterByBatch.get(batch.id)));
    },
    enabled: activeModule === 'aquaculture'
  });
  const aquaculture = { batches: aquacultureQuery.data ?? [] };
  const circularQuery = useQuery({
    queryKey: ['circular-batches'],
    queryFn: async () => {
      const batches = await ApiClient.get('/universal-batches', { domain: 'CIRCULAR' });
      return Promise.all(batches.map(batch => ApiClient.get('/universal-batches/' + batch.id)));
    },
    enabled: activeModule === 'circular'
  });
  const circularBatches = circularQuery.data ?? [];
  const circular = {
    bsfBatches: circularBatches.filter(batch => batch.bsfDetail).map(batch => ({
      id: batch.id, code: batch.batchCode, name: batch.name, status: batch.status,
      initialQuantity: batch.bsfDetail.substrateWeightKg, unit: 'kg',
      larvaeYieldKg: batch.events.filter(event => event.eventType === 'BSF_HARVEST')
        .reduce((total, event) => total + (event.data.freshPrepupaeKg ?? 0), 0),
      lastFeed: batch.events.find(event => event.eventType === 'BSF_FEED_INTAKE')?.data
    })),
    compostBatches: circularBatches.filter(batch => batch.compostDetail).map(batch => {
      const last = batch.events.find(event => event.eventType === 'COMPOST_TURN')?.data;
      return {
        id: batch.id, code: batch.batchCode, name: batch.name, bayNumber: batch.compostDetail.bayNumber,
        turnCount: batch.compostDetail.turnCount, temperatureC: last?.coreTempC,
        moisturePercent: last?.moisturePercent, maturityStage: last?.phase
      };
    })
  };
  const inventoryQuery = useQuery({
    queryKey: ['inventory-items'], queryFn: () => ApiClient.get('/inventory/items'),
    enabled: activeModule === 'inventory', staleTime: 0
  });
  const inventory = { ...initialInventoryData, items: inventoryQuery.data ?? [] };
  const [energyWater, setEnergyWater] = useState(initialEnergyWaterData);

  // Drawer & Dialog States for Contextual CRUD
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false);
  const [selected, setSelectedRecord] = useState(null);
  const batchDetail = useQuery({
    queryKey: ['operations-batch-detail', selected?.id],
    queryFn: () => ApiClient.get('/universal-batches/' + selected.id),
    enabled: ['livestock', 'aquaculture'].includes(activeModule) && detailDrawerOpen && Boolean(selected),
    staleTime: 0
  });
  let selectedRecord = selected;
  if (batchDetail.data && activeModule === 'livestock') selectedRecord = formatLivestockBatch(batchDetail.data);
  if (batchDetail.data && activeModule === 'aquaculture') selectedRecord = formatAquacultureBatch(batchDetail.data);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [batchFormError, setBatchFormError] = useState('');
  const [savingBatch, setSavingBatch] = useState(false);
  const batchOptions = useQuery({
    queryKey: ['production-options'], queryFn: () => ApiClient.get('/universal-batches/form-options'),
    enabled: ['livestock', 'aquaculture'].includes(activeModule) && addModalOpen
  });
  const [toastMsg, setToastMsg] = useState('');
  const [cultivationDrawerOpen, setCultivationDrawerOpen] = useState(false);
  const [harvestDrawerOpen, setHarvestDrawerOpen] = useState(false);
  const [harvestBatch, setHarvestBatch] = useState(null);

  // Livestock & Aquaculture Drawer States
  const [eggHarvestDrawerOpen, setEggHarvestDrawerOpen] = useState(false);
  const [livestockFeedDrawerOpen, setLivestockFeedDrawerOpen] = useState(false);
  const [activeLivestockBatch, setActiveLivestockBatch] = useState(null);
  const [waterTestDrawerOpen, setWaterTestDrawerOpen] = useState(false);
  const [fishFeedDrawerOpen, setFishFeedDrawerOpen] = useState(false);
  const [activeAquaPond, setActiveAquaPond] = useState(null);

  // Circular & Inventory Drawer States
  const [bsfFeedDrawerOpen, setBsfFeedDrawerOpen] = useState(false);
  const [maggotHarvestDrawerOpen, setMaggotHarvestDrawerOpen] = useState(false);
  const [activeBsfBatch, setActiveBsfBatch] = useState(null);
  const [compostTurnDrawerOpen, setCompostTurnDrawerOpen] = useState(false);
  const [activeCompostBatch, setActiveCompostBatch] = useState(null);
  const [stockMovementDrawerOpen, setStockMovementDrawerOpen] = useState(false);
  const [ledgerHistoryDrawerOpen, setLedgerHistoryDrawerOpen] = useState(false);
  const [activeInventoryItem, setActiveInventoryItem] = useState(null);

  // Microgrid Feature Drawer States
  const [dispatchDrawerOpen, setDispatchDrawerOpen] = useState(false);
  const [manualIngestDrawerOpen, setManualIngestDrawerOpen] = useState(false);

  // Handlers
  const handleCultivationBatchCreated = async payload => {
    const batch = await ApiClient.post('/universal-batches', payload);
    setPage(0);
    await cultivationQuery.refetch();
    setToastMsg(`Cultivation batch ${batch.batchCode} started successfully.`);
  };
  const handleHarvestLogged = async (batchId, payload) => {
    const output = await ApiClient.post('/universal-batches/' + batchId + '/outputs', payload);
    await cultivationQuery.refetch();
    setToastMsg(`Harvest of ${output.quantity} ${output.measurementUnit} saved to inventory.`);
  };
  const handleEggHarvestLogged = async (_batchId, harvest) => {
    await livestockQuery.refetch();
    setToastMsg(`Recorded ${harvest.result.eggsCollected} eggs.`);
  };
  const handleLivestockFeedLogged = async (_batchId, feed) => {
    await livestockQuery.refetch();
    setToastMsg(`Recorded ${feed.result.quantityKg} kg feed ration for flock.`);
  };
  const handleWaterTestLogged = async (_pondId, testData) => {
    await aquacultureQuery.refetch();
    setToastMsg(`Water test saved. Status: ${testData.result.evaluation.status}.`);
  };
  const handleFishFeedLogged = async (_pondId, feedData) => {
    await aquacultureQuery.refetch();
    setToastMsg(`Recorded ${feedData.result.amountGrams} g fish feed.`);
  };
  const handleBsfFeedLogged = async (_batchId, payload) => {
    await circularQuery.refetch();
    setToastMsg(`Recorded ${payload.feedWeightKg} kg BSF feed.`);
  };
  const handleMaggotHarvestLogged = async (_batchId, payload) => {
    await circularQuery.refetch();
    setToastMsg(`Recorded ${payload.prepupaeYieldKg} kg prepupae harvest.`);
  };
  const handleCompostTurnLogged = async (_batchId, payload) => {
    await circularQuery.refetch();
    setToastMsg(`Saved compost turn at ${payload.coreTempC}°C.`);
  };
  const handleStockMovementLogged = async () => {
    await inventoryQuery.refetch();
    setToastMsg('Inventory movement saved.');
  };

  // Form States
  const [batchForm, setBatchForm] = useState({
    code: '',
    name: '',
    domain: 'Cultivation',
    variety: '',
    zone: 'Zone 1: Micro-Greenhouse',
    status: 'Active',
    startDate: '2026-11-12',
    expectedEndDate: '2026-12-20',
    initialQuantity: '100',
    unit: 'kg',
    notes: ''
  });
  const [newTypeForm, setNewTypeForm] = useState({
    name: '',
    domain: 'Cultivation',
    defaultUnit: 'kg'
  });

  // Module Definitions (Final Canonical Management Submenu)
  const modules = [{
    id: 'cultivation',
    path: PATHS.MANAGEMENT.CULTIVATION,
    label: 'Cultivation',
    icon: <Grass fontSize="small" />,
    count: cultivation.batches.length + ' Batches'
  }, {
    id: 'livestock',
    path: PATHS.MANAGEMENT.LIVESTOCK,
    label: 'Livestock',
    icon: <Pets fontSize="small" />,
    count: livestock.batches.length + ' Batches'
  }, {
    id: 'aquaculture',
    path: PATHS.MANAGEMENT.AQUACULTURE,
    label: 'Aquaculture',
    icon: <SetMeal fontSize="small" />,
    count: aquaculture.batches.length + ' Batches'
  }, {
    id: 'circular',
    path: PATHS.MANAGEMENT.CIRCULAR,
    label: 'Circular',
    icon: <Loop fontSize="small" />,
    count: circular.compostBatches.length + ' Batches'
  }, {
    id: 'inventory',
    path: PATHS.MANAGEMENT.INVENTORY,
    label: 'Inventory',
    icon: <Inventory2Outlined fontSize="small" />,
    count: inventory.items.length + ' Items'
  }, {
    id: 'energy-water',
    path: PATHS.MANAGEMENT.ENERGY_WATER,
    label: 'Energy & Water',
    icon: <Bolt fontSize="small" />,
    count: '3 Tanks • 5.2 kWp'
  }, {
    id: 'config',
    path: PATHS.MANAGEMENT.CATALOG,
    label: 'Catalog & Configuration',
    icon: <SettingsSuggest fontSize="small" />,
    count: config.types.length + ' Types'
  }];
  const handleOpenDetail = record => {
    setSelectedRecord(record);
    setDetailDrawerOpen(true);
  };
  const persistedBatchTab = ['livestock', 'aquaculture'].includes(activeModule);

  function openBatchForm() {
    if (activeModule === 'cultivation') {
      setCultivationDrawerOpen(true);
      return;
    }
    if (persistedBatchTab) {
      const isLivestock = activeModule === 'livestock';
      setBatchForm(previous => ({
        ...previous, code: 'BAT-' + (isLivestock ? 'LIV-' : 'AQU-') + crypto.randomUUID(), name: '', zone: '',
        domain: isLivestock ? 'Livestock' : 'Aquaculture',
        status: 'Active', initialQuantity: '1', unit: isLivestock ? 'birds' : 'head', notes: '',
        startDate: new Date().toISOString().slice(0, 10), expectedEndDate: ''
      }));
    }
    setBatchFormError('');
    setAddModalOpen(true);
  }

  const handleCreateUniversalBatch = async e => {
    e.preventDefault();
    if (persistedBatchTab) {
      setSavingBatch(true);
      setBatchFormError('');
      try {
        const batch = await ApiClient.post('/universal-batches', {
          batchCode: batchForm.code, name: batchForm.name.trim(), domain: activeModule.toUpperCase(), zoneId: batchForm.zone,
          initialQuantity: Number(batchForm.initialQuantity), measurementUnit: batchForm.unit,
          startDate: new Date(batchForm.startDate).toISOString(),
          expectedEndDate: batchForm.expectedEndDate ? new Date(batchForm.expectedEndDate).toISOString() : undefined,
          notes: batchForm.notes
        });
        await (activeModule === 'livestock' ? livestockQuery : aquacultureQuery).refetch();
        setAddModalOpen(false);
        setToastMsg(`Batch ${batch.batchCode} created.`);
      } catch (error) {
        setBatchFormError(error.message);
      } finally {
        setSavingBatch(false);
      }
      return;
    }
    const newCode = batchForm.code || `BAT-${new Date().getFullYear()}-${batchForm.domain.substring(0, 3).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    const newBatch = {
      id: `bat-${Date.now()}`,
      code: newCode,
      name: batchForm.name,
      status: batchForm.status,
      zone: batchForm.zone,
      startDate: batchForm.startDate,
      expectedEndDate: batchForm.expectedEndDate,
      actualEndDate: null,
      initialQuantity: Number(batchForm.initialQuantity) || 1,
      unit: batchForm.unit,
      harvests: [],
      notes: batchForm.notes,
      history: [{
        date: 'Just now',
        action: `Universal Batch Created in state: ${batchForm.status}`,
        user: 'Vincent'
      }]
    };
    setAddModalOpen(false);
    setToastMsg(`Universal Batch "${newBatch.code} — ${newBatch.name}" registered in ${newBatch.status} state!`);
    setBatchForm({
      code: '',
      name: '',
      domain: 'Cultivation',
      variety: '',
      zone: 'Zone 1: Micro-Greenhouse',
      status: 'Active',
      startDate: '2026-11-12',
      expectedEndDate: '2026-12-20',
      initialQuantity: '100',
      unit: 'kg',
      notes: ''
    });
  };
  const handleAddCustomType = e => {
    e.preventDefault();
    const newEntry = {
      id: `type-${Date.now()}`,
      name: newTypeForm.name,
      domain: newTypeForm.domain,
      defaultUnit: newTypeForm.defaultUnit,
      icon: 'Spa'
    };
    setConfig({
      ...config,
      types: [...config.types, newEntry]
    });
    setNewTypeForm({
      name: '',
      domain: 'Cultivation',
      defaultUnit: 'kg'
    });
    setToastMsg(`Custom type "${newEntry.name}" added to Taxonomy.`);
  };
  return <>
      <Head>
        <title>Terra Interface — Management (Domain Modules)</title>
      </Head>

      {/* HEADER */}
      <Box sx={{
      mb: 3.5,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      flexWrap: 'wrap',
      gap: 2
    }}>
        <Box>
          <Box sx={{
          display: 'flex',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
          mb: 0.5
        }}>
            <Typography variant="caption" sx={{
            color: 'hsl(var(--foreground))',
            fontWeight: 800,
            letterSpacing: '0.08em',
            textTransform: 'uppercase'
          }}>
              07. HOMESTEAD MANAGEMENT • DOMAIN MODULES
            </Typography>
            <Chip label="Modular Monolith • Embedded Domain CRUD" size="small" sx={{
            bgcolor: 'hsl(var(--foreground)/0.08)',
            color: 'hsl(var(--foreground))',
            fontWeight: 700,
            fontSize: '0.72rem'
          }} />
          </Box>
          <Typography variant="h4" sx={{
          fontWeight: 800,
          color: 'hsl(var(--foreground))',
          letterSpacing: '-0.02em'
        }}>
            Homestead Domain Management
          </Typography>
          <Typography variant="body1" sx={{
          color: 'hsl(var(--muted-foreground))',
          maxWidth: 760
        }}>
            Management is a navigation entry to management modules. All operational CRUD functionality remains embedded within each respective domain module across Vincent's Farm (300 m²).
          </Typography>
        </Box>

        <Box sx={{
        display: 'flex',
        gap: 1.5,
        alignItems: 'center',
        flexWrap: 'wrap'
      }}>
          <Button
            variant="contained"
            onClick={openBatchForm}
            startIcon={<Add sx={{ color: 'hsl(var(--primary-foreground))' }} />}
            sx={{
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--primary))',
              color: 'hsl(var(--primary-foreground)) !important',
              fontWeight: 700,
              fontSize: '0.85rem',
              textTransform: 'none',
              boxShadow: '0 4px 14px hsl(var(--primary)/0.2)',
              '&:hover': {
                bgcolor: 'hsl(var(--foreground))',
                color: 'hsl(var(--primary-foreground)) !important'
              }
            }}
          >
            Create New Batch / Record
          </Button>

        </Box>
      </Box>

      {/* MODULE SELECTOR TABS */}
      <Box sx={{
        display: 'flex',
        gap: 1.2,
        overflowX: 'auto',
        pb: 1,
        mb: 3.5
      }}>
        {modules.map(m => (
          <Box
            key={m.id}
            component={Link}
            to={m.path}
            aria-current={activeModule === m.id ? 'page' : undefined}
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              px: 2,
              py: 1.2,
              borderRadius: 1.5,
              cursor: 'pointer',
              textDecoration: 'none',
              bgcolor: activeModule === m.id ? 'hsl(var(--primary))' : 'hsl(var(--card))',
              color: activeModule === m.id ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
              border: `1px solid ${activeModule === m.id ? 'hsl(var(--primary))' : 'hsl(var(--foreground)/0.12)'}`,
              boxShadow: activeModule === m.id ? '0 4px 14px hsl(var(--primary)/0.2)' : '0 1px 3px hsl(var(--foreground)/0.03)',
              transition: 'all 0.2s ease',
              minWidth: 'fit-content',
              '&:hover': {
                bgcolor: activeModule === m.id ? 'hsl(var(--foreground))' : 'hsl(var(--secondary))',
                borderColor: 'hsl(var(--primary))'
              }
            }}
          >
            <Box sx={{
              color: activeModule === m.id ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
              display: 'flex'
            }}>
              {m.icon}
            </Box>
            <Box>
              <Typography variant="subtitle2" sx={{
                fontWeight: 800,
                color: 'inherit',
                fontSize: '0.84rem',
                lineHeight: 1.2
              }}>
                {m.label}
              </Typography>
              <Typography variant="caption" sx={{
                color: activeModule === m.id ? 'hsl(var(--card)/0.8)' : 'hsl(var(--muted-foreground))',
                fontSize: '0.68rem',
                display: 'block'
              }}>
                {m.count}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {/* SEARCH & ACTION TOOLBAR */}
      <Paper elevation={0} sx={{
        p: 2,
        borderRadius: 1.5,
        bgcolor: 'hsl(var(--card))',
        border: '1px solid hsl(var(--foreground)/0.1)',
        boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 2,
        mb: 3
      }}>
        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          flexGrow: 1,
          maxWidth: 440
        }}>
          <TextField
            fullWidth
            size="small"
            placeholder={`Search ${activeModule} records, codes, varieties, zones...`}
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search sx={{ color: 'hsl(var(--foreground))' }} fontSize="small" />
                </InputAdornment>
              ),
              sx: {
                borderRadius: 1.5,
                bgcolor: 'hsl(var(--background))',
                '& fieldset': {
                  borderColor: 'hsl(var(--foreground)/0.1)'
                }
              }
            }}
          />
        </Box>

        <Box sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5
        }}>
          <Chip
            icon={<FilterList fontSize="small" />}
            label="Universal Lifecycle: Draft → Planned → Active → On Hold → Completed"
            sx={{
              bgcolor: 'hsl(var(--foreground)/0.06)',
              color: 'hsl(var(--foreground))',
              fontWeight: 700,
              fontSize: '0.72rem',
              borderRadius: 1.5
            }}
          />
        </Box>
      </Paper>

      {/* TAB VIEWS */}
      {activeModule === 'cultivation' && cultivationQuery.isPending && <div role="status">Loading batches…</div>}
      {activeModule === 'cultivation' && cultivationQuery.error && <div role="alert">{cultivationQuery.error.message}</div>}
      {activeModule === 'cultivation' && (
        <CultivationTab
          cultivation={cultivation}
          searchQuery={searchQuery}
          page={page}
          rowsPerPage={rowsPerPage}
          setPage={setPage}
          setRowsPerPage={setRowsPerPage}
          handleOpenDetail={handleOpenDetail}
          getStatusColor={getStatusColor}
        />
      )}

      {activeModule === 'livestock' && livestockQuery.isPending && <div role="status">Loading batches…</div>}
      {activeModule === 'livestock' && livestockQuery.error && <Alert severity="error">{livestockQuery.error.message}</Alert>}
      {activeModule === 'livestock' && (
        <LivestockTab
          livestock={livestock}
          searchQuery={searchQuery}
          handleOpenDetail={handleOpenDetail}
        />
      )}

      {activeModule === 'aquaculture' && aquacultureQuery.isPending && <div role="status">Loading pond batches…</div>}
      {activeModule === 'aquaculture' && aquacultureQuery.error && <Alert severity="error">{aquacultureQuery.error.message}</Alert>}
      {activeModule === 'aquaculture' && (
        <AquacultureTab
          aquaculture={aquaculture}
          searchQuery={searchQuery}
          handleOpenDetail={handleOpenDetail}
        />
      )}

      {activeModule === 'circular' && circularQuery.error && <Alert severity="error">{circularQuery.error.message}</Alert>}
      {activeModule === 'circular' && (
        <CircularTab
          circular={circular}
          setActiveBsfBatch={setActiveBsfBatch}
          setBsfFeedDrawerOpen={setBsfFeedDrawerOpen}
          setMaggotHarvestDrawerOpen={setMaggotHarvestDrawerOpen}
          setActiveCompostBatch={setActiveCompostBatch}
          setCompostTurnDrawerOpen={setCompostTurnDrawerOpen}
        />
      )}

      {activeModule === 'inventory' && inventoryQuery.error && <div role="alert">{inventoryQuery.error.message}</div>}
      {activeModule === 'inventory' && (
        <InventoryTab
          inventory={inventory}
          searchQuery={searchQuery}
          setActiveInventoryItem={setActiveInventoryItem}
          setStockMovementDrawerOpen={setStockMovementDrawerOpen}
          setLedgerHistoryDrawerOpen={setLedgerHistoryDrawerOpen}
        />
      )}

      {activeModule === 'energy-water' && (
        <EnergyWaterTab
          energyWater={energyWater}
          setManualIngestDrawerOpen={setManualIngestDrawerOpen}
          setDispatchDrawerOpen={setDispatchDrawerOpen}
        />
      )}

      {activeModule === 'config' && (
        <ConfigTab
          config={config}
          newTypeForm={newTypeForm}
          setNewTypeForm={setNewTypeForm}
          handleAddCustomType={handleAddCustomType}
        />
      )}

      {/* CONTEXTUAL DETAIL DRAWER */}
      <Drawer anchor="right" open={detailDrawerOpen} onClose={() => setDetailDrawerOpen(false)} PaperProps={{
      sx: {
        width: {
          xs: '100%',
          sm: 460
        },
        p: 3,
        bgcolor: 'hsl(var(--card))',
        borderLeft: '1px solid hsl(var(--foreground)/0.1)'
      }
    }}>
        {selectedRecord && <Box sx={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%'
      }}>
            <Box sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 1.5
        }}>
              <Chip label={selectedRecord.code || 'RECORD'} size="small" sx={{
            bgcolor: 'hsl(var(--foreground)/0.08)',
            color: 'hsl(var(--foreground))',
            fontWeight: 800
          }} />
              <IconButton onClick={() => setDetailDrawerOpen(false)} size="small">
                <Close fontSize="small" />
              </IconButton>
            </Box>

            <Typography variant="h5" sx={{
          fontWeight: 800,
          color: 'hsl(var(--foreground))',
          mb: 0.5
        }}>
              {selectedRecord.name || selectedRecord.breed}
            </Typography>
            <Typography variant="caption" sx={{
          color: 'hsl(var(--muted-foreground))',
          fontWeight: 600,
          display: 'block',
          mb: 2
        }}>
              Location: {selectedRecord.zone || selectedRecord.location || "Vincent's Farm"}
            </Typography>

            <Divider sx={{
          mb: 2
        }} />

            {/* Lifecycle Status Pill */}
            {selectedRecord.status && <Box sx={{
          p: 1.5,
          borderRadius: 2.5,
          bgcolor: 'hsl(var(--background))',
          mb: 2
        }}>
                <Typography variant="caption" sx={{
            color: 'hsl(var(--muted-foreground))',
            display: 'block'
          }}>Universal Batch State</Typography>
                <Typography variant="subtitle1" sx={{
            fontWeight: 800,
            color: 'hsl(var(--foreground))'
          }}>
                  {selectedRecord.status}
                </Typography>
                <Typography variant="caption" sx={{
            color: 'hsl(var(--muted-foreground))'
          }}>
                  Timeline: {selectedRecord.startDate} &rarr; {selectedRecord.expectedEndDate}
                </Typography>
              </Box>}

            {/* Quick Action: Log Harvest Output (Cultivation) */}
            {selectedRecord.harvests && activeModule === 'cultivation' && <Button fullWidth variant="outlined" size="small" startIcon={<Spa />} onClick={() => {
          setDetailDrawerOpen(false);
          setHarvestBatch(selectedRecord);
          setHarvestDrawerOpen(true);
        }} sx={{
          borderRadius: 2.5,
          textTransform: 'none',
          fontWeight: 700,
          color: 'hsl(var(--primary))',
          borderColor: 'hsl(var(--primary))',
          '&:hover': {
            bgcolor: 'hsl(var(--primary)/0.08)',
            borderColor: 'hsl(var(--foreground))'
          },
          mb: 2.5
        }}>
                + Log Harvest Output
              </Button>}

            {/* Quick Actions: Livestock (Egg Harvest & Feed) */}
            {activeModule === 'livestock' && <Box sx={{
          display: 'flex',
          gap: 1,
          mb: 2.5
        }}>
                <Button fullWidth variant="outlined" size="small" startIcon={<Egg />} onClick={() => {
            setDetailDrawerOpen(false);
            setActiveLivestockBatch(selectedRecord);
            setEggHarvestDrawerOpen(true);
          }} sx={{
            borderRadius: 2.5,
            textTransform: 'none',
            fontWeight: 700,
            color: '#D97706',
            borderColor: '#D97706',
            '&:hover': {
              bgcolor: 'rgba(217, 119, 6, 0.08)',
              borderColor: '#B45309'
            }
          }}>
                  Record Eggs
                </Button>
                <Button fullWidth variant="outlined" size="small" startIcon={<RestaurantMenu />} onClick={() => {
            setDetailDrawerOpen(false);
            setActiveLivestockBatch(selectedRecord);
            setLivestockFeedDrawerOpen(true);
          }} sx={{
            borderRadius: 2.5,
            textTransform: 'none',
            fontWeight: 700,
            color: 'hsl(var(--primary))',
            borderColor: 'hsl(var(--primary))',
            '&:hover': {
              bgcolor: 'hsl(var(--primary)/0.08)',
              borderColor: 'hsl(var(--foreground))'
            }
          }}>
                  Log Feed
                </Button>
              </Box>}

            {/* Quick Actions: Aquaculture (Water Test & Fish Feed) */}
            {activeModule === 'aquaculture' && <Box sx={{
          display: 'flex',
          gap: 1,
          mb: 2.5
        }}>
                <Button fullWidth variant="outlined" size="small" startIcon={<Opacity />} onClick={() => {
            setDetailDrawerOpen(false);
            setActiveAquaPond(selectedRecord);
            setWaterTestDrawerOpen(true);
          }} sx={{
            borderRadius: 2.5,
            textTransform: 'none',
            fontWeight: 700,
            color: '#2563EB',
            borderColor: '#2563EB',
            '&:hover': {
              bgcolor: 'rgba(37, 99, 235, 0.08)',
              borderColor: '#1D4ED8'
            }
          }}>
                  Water Test
                </Button>
                <Button fullWidth variant="outlined" size="small" startIcon={<SetMeal />} onClick={() => {
            setDetailDrawerOpen(false);
            setActiveAquaPond(selectedRecord);
            setFishFeedDrawerOpen(true);
          }} sx={{
            borderRadius: 2.5,
            textTransform: 'none',
            fontWeight: 700,
            color: 'hsl(var(--primary))',
            borderColor: 'hsl(var(--primary))',
            '&:hover': {
              bgcolor: 'hsl(var(--primary)/0.08)',
              borderColor: 'hsl(var(--foreground))'
            }
          }}>
                  Fish Feed
                </Button>
              </Box>}

            {/* Output / Harvest Records */}
            {selectedRecord.harvests && selectedRecord.harvests.length > 0 && <Box sx={{
          mb: 2.5
        }}>
                <Typography variant="subtitle2" sx={{
            fontWeight: 800,
            color: 'hsl(var(--foreground))',
            mb: 1
          }}>
                  Recorded Batch Outputs ({selectedRecord.harvests.length})
                </Typography>
                <Box sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 1
          }}>
                  {selectedRecord.harvests.map((h, idx) => <Box key={idx} sx={{
              p: 1.2,
              borderRadius: 2,
              bgcolor: 'hsl(var(--secondary))',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center'
            }}>
                      <Box>
                        <Typography variant="caption" sx={{
                  fontWeight: 700,
                  color: 'hsl(var(--foreground))'
                }}>{h.date}</Typography>
                        <Typography variant="caption" sx={{
                  color: 'hsl(var(--muted-foreground))',
                  display: 'block'
                }}>Grade: {h.grade || 'Prime'}</Typography>
                      </Box>
                      <Typography variant="subtitle2" sx={{
                fontWeight: 800,
                color: 'hsl(var(--primary))'
              }}>
                        {h.quantity} {h.unit}
                      </Typography>
                    </Box>)}
                </Box>
              </Box>}

            {/* Audit History Log */}
            <Typography variant="subtitle2" sx={{
          fontWeight: 800,
          color: 'hsl(var(--foreground))',
          mb: 1
        }}>
              Operational Audit History
            </Typography>
            <Box sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 1,
          overflowY: 'auto',
          flexGrow: 1
        }}>
              {(selectedRecord.history || [{
            date: '2026-11-12',
            action: 'Record initialized by steward Vincent',
            user: 'Vincent'
          }]).map((h, idx) => <Box key={idx} sx={{
            p: 1.2,
            borderRadius: 2,
            bgcolor: 'hsl(var(--background))',
            borderLeft: '3px solid hsl(var(--primary))'
          }}>
                  <Typography variant="caption" sx={{
              fontWeight: 700,
              color: 'hsl(var(--foreground))'
            }}>{h.action}{h.notes && ` · ${h.notes}`}</Typography>
                  <Typography variant="caption" sx={{
              color: 'hsl(var(--muted-foreground))',
              display: 'block'
            }}>{h.date} • {h.user}</Typography>
                </Box>)}
            </Box>

            <Box sx={{
          pt: 2,
          mt: 'auto',
          borderTop: '1px solid hsl(var(--foreground)/0.08)'
        }}>
              <Button fullWidth variant="outlined" onClick={() => setDetailDrawerOpen(false)} sx={{
            borderRadius: 1.5,
            textTransform: 'none',
            fontWeight: 700,
            borderColor: 'hsl(var(--foreground)/0.2)',
            color: 'hsl(var(--foreground))'
          }}>
                Close Console
              </Button>
            </Box>
          </Box>}
      </Drawer>

      {/* CONTEXTUAL ADD UNIVERSAL BATCH MODAL */}
      <Dialog open={addModalOpen} onClose={() => setAddModalOpen(false)} maxWidth="sm" fullWidth PaperProps={{
      sx: {
        borderRadius: 1.5,
        p: 1.5,
        bgcolor: 'hsl(var(--card))'
      }
    }}>
        <DialogTitle>
          <Typography variant="h6" sx={{
          fontWeight: 800,
          color: 'hsl(var(--foreground))'
        }}>
            Register New Universal Batch
          </Typography>
          <Typography variant="caption" sx={{
          color: 'hsl(var(--muted-foreground))'
        }}>
            Lifecycle: Draft &rarr; Planned &rarr; Active &rarr; On Hold &rarr; Completed
          </Typography>
        </DialogTitle>
        <form onSubmit={handleCreateUniversalBatch}>
          <DialogContent>
            {(batchFormError || batchOptions.error) && <Alert severity="error">{batchFormError || batchOptions.error.message}</Alert>}
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <TextField fullWidth required label="Batch Name" placeholder="e.g. Winter Romanesco Hydroponic NFT, Joper Broiler Cycle 5" value={batchForm.name} onChange={e => setBatchForm({
                ...batchForm,
                name: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }} />
              </Grid>
              {!persistedBatchTab && <>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth select label="Production Domain" value={batchForm.domain} onChange={e => setBatchForm({
                ...batchForm,
                domain: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }}>
                  <MenuItem value="Cultivation">Cultivation</MenuItem>
                  <MenuItem value="Livestock">Livestock</MenuItem>
                  <MenuItem value="Aquaculture">Aquaculture</MenuItem>
                  <MenuItem value="Circular">Circular</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth select label="Lifecycle Status" value={batchForm.status} onChange={e => setBatchForm({
                ...batchForm,
                status: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }}>
                  <MenuItem value="Draft">Draft</MenuItem>
                  <MenuItem value="Planned">Planned</MenuItem>
                  <MenuItem value="Active">Active</MenuItem>
                  <MenuItem value="On Hold">On Hold</MenuItem>
                  <MenuItem value="Completed">Completed</MenuItem>
                </TextField>
              </Grid>
              </>}
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required type="number" label="Initial Quantity" value={batchForm.initialQuantity} onChange={e => setBatchForm({
                ...batchForm,
                initialQuantity: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth select label="Measurement Unit" value={batchForm.unit} onChange={e => setBatchForm({
                ...batchForm,
                unit: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }}>
                  {config.measurementUnits.map(u => <MenuItem key={u} value={u}>{u}</MenuItem>)}
                </TextField>
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth required type="date" label="Start Date" InputLabelProps={{
                shrink: true
              }} value={batchForm.startDate} onChange={e => setBatchForm({
                ...batchForm,
                startDate: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }} />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField fullWidth type="date" label="Expected End Date" InputLabelProps={{
                shrink: true
              }} value={batchForm.expectedEndDate} onChange={e => setBatchForm({
                ...batchForm,
                expectedEndDate: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }} />
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth required select label="Homestead Zone / Location" value={batchForm.zone} onChange={e => setBatchForm({
                ...batchForm,
                zone: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }}>
                  {persistedBatchTab
                    ? batchOptions.data?.zones.map(zone => <MenuItem key={zone.id} value={zone.id}>{zone.name}</MenuItem>)
                    : <>
                  <MenuItem value="Zone 1: Micro-Greenhouse">Zone 1: Micro-Greenhouse</MenuItem>
                  <MenuItem value="Zone 2: Aquaponics">Zone 2: Aquaponics & Tilapia Pond</MenuItem>
                  <MenuItem value="Zone 3: Poultry Hub">Zone 3: Poultry & BSF Hub</MenuItem>
                  <MenuItem value="Zone 4: Permaculture Beds">Zone 4: Permaculture Beds</MenuItem>
                  <MenuItem value="Zone 5: Solar Array">Zone 5: Solar Array & Battery</MenuItem>
                  <MenuItem value="Zone 6: Water Catchment">Zone 6: Water Catchment</MenuItem>
                    </>}
                </TextField>
              </Grid>
              <Grid item xs={12}>
                <TextField fullWidth multiline rows={2} label="Operational Instructions / Notes" placeholder="Feed type, seed provenance, nursery chamber..." value={batchForm.notes} onChange={e => setBatchForm({
                ...batchForm,
                notes: e.target.value
              })} size="small" sx={{
                '& fieldset': {
                  borderRadius: 1.5
                }
              }} />
              </Grid>
            </Grid>
          </DialogContent>
          <DialogActions sx={{
          px: 3,
          pb: 2.5
        }}>
            <Button onClick={() => setAddModalOpen(false)} sx={{
            color: 'hsl(var(--muted-foreground))',
            textTransform: 'none',
            fontWeight: 600
          }}>
              Cancel
            </Button>
            <Button type="submit" disabled={savingBatch || (persistedBatchTab && !batchForm.zone)} variant="contained" sx={{
            bgcolor: 'hsl(var(--primary))',
            color: 'hsl(var(--primary-foreground)) !important',
            borderRadius: 1.5,
            px: 3,
            textTransform: 'none',
            fontWeight: 700,
            boxShadow: '0 2px 8px hsl(var(--primary)/0.2)',
            '&:hover': {
              bgcolor: 'hsl(var(--foreground))',
              color: 'hsl(var(--primary-foreground)) !important'
            }
          }}>
              Create Universal Batch
            </Button>
          </DialogActions>
        </form>
      </Dialog>

      {/* SNACKBAR */}
      <Snackbar open={Boolean(toastMsg)} autoHideDuration={4000} onClose={() => setToastMsg('')} anchorOrigin={{
      vertical: 'bottom',
      horizontal: 'center'
    }}>
        <Alert onClose={() => setToastMsg('')} severity="success" sx={{
        borderRadius: 1.5,
        bgcolor: 'hsl(var(--primary))',
        color: 'hsl(var(--primary-foreground))',
        fontWeight: 600
      }}>
          {toastMsg}
        </Alert>
      </Snackbar>

      {/* CULTIVATION FEATURE DRAWERS */}
      <AddCultivationBatchDrawer open={cultivationDrawerOpen} onClose={() => setCultivationDrawerOpen(false)} onBatchCreated={handleCultivationBatchCreated} />
      <RecordCultivationHarvestDrawer open={harvestDrawerOpen} onClose={() => {
      setHarvestDrawerOpen(false);
      setHarvestBatch(null);
    }} batch={harvestBatch} onHarvestLogged={handleHarvestLogged} />

      {/* LIVESTOCK FEATURE DRAWERS */}
      <RecordEggHarvestDrawer open={eggHarvestDrawerOpen} onClose={() => {
      setEggHarvestDrawerOpen(false);
      setActiveLivestockBatch(null);
    }} batch={activeLivestockBatch} onEggHarvestLogged={handleEggHarvestLogged} />
      <LogLivestockFeedDrawer open={livestockFeedDrawerOpen} onClose={() => {
      setLivestockFeedDrawerOpen(false);
      setActiveLivestockBatch(null);
    }} batch={activeLivestockBatch} onFeedLogged={handleLivestockFeedLogged} />

      {/* AQUACULTURE FEATURE DRAWERS */}
      <RecordWaterTestDrawer open={waterTestDrawerOpen} onClose={() => {
      setWaterTestDrawerOpen(false);
      setActiveAquaPond(null);
    }} pond={activeAquaPond} onWaterTestLogged={handleWaterTestLogged} />
      <LogFishFeedingDrawer open={fishFeedDrawerOpen} onClose={() => {
      setFishFeedDrawerOpen(false);
      setActiveAquaPond(null);
    }} pond={activeAquaPond} onFeedingLogged={handleFishFeedLogged} />

      {/* CIRCULAR SYSTEMS FEATURE DRAWERS */}
      <RecordBsfFeedDrawer open={bsfFeedDrawerOpen} onClose={() => {
      setBsfFeedDrawerOpen(false);
      setActiveBsfBatch(null);
    }} batch={activeBsfBatch} onFeedLogged={handleBsfFeedLogged} />
      <RecordMaggotHarvestDrawer open={maggotHarvestDrawerOpen} onClose={() => {
      setMaggotHarvestDrawerOpen(false);
      setActiveBsfBatch(null);
    }} batch={activeBsfBatch} onHarvestLogged={handleMaggotHarvestLogged} />
      <RecordCompostTurnDrawer open={compostTurnDrawerOpen} onClose={() => {
      setCompostTurnDrawerOpen(false);
      setActiveCompostBatch(null);
    }} batch={activeCompostBatch} onTurnLogged={handleCompostTurnLogged} />

      {/* INVENTORY LEDGER FEATURE DRAWERS */}
      <RecordStockMovementDrawer open={stockMovementDrawerOpen} onClose={() => {
      setStockMovementDrawerOpen(false);
      setActiveInventoryItem(null);
    }} item={activeInventoryItem || inventory.items[0]} items={inventory.items} onMovementLogged={handleStockMovementLogged} />
      <InventoryLedgerHistoryDrawer open={ledgerHistoryDrawerOpen} onClose={() => {
      setLedgerHistoryDrawerOpen(false);
      setActiveInventoryItem(null);
    }} item={activeInventoryItem} />

      {/* MICROGRID FEATURE DRAWERS */}
      <ConfigureDispatchPolicyDrawer open={dispatchDrawerOpen} onClose={() => setDispatchDrawerOpen(false)} onPolicyUpdated={pol => setToastMsg(`Dispatch policy updated: ${pol.solarDumpMode}`)} />
      <ManualTelemetryIngestDrawer open={manualIngestDrawerOpen} onClose={() => setManualIngestDrawerOpen(false)} onTelemetryIngested={snap => setToastMsg(`Probe telemetry ingested: ${snap.solarGenerationKw} kW solar, ${snap.batterySoC}% SoC`)} />
    </>;
}
