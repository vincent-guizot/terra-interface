import React, { useState } from 'react';
import Head from '../../components/shared/PageHead.jsx';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Grid,
  LinearProgress,
  Snackbar,
  Alert,
  Divider,
} from '@mui/material';
import {
  Bolt,
  Opacity,
  Kitchen,
  Loop,
  WbSunny,
  BatteryChargingFull,
  Tune,
  CheckCircle,
  Spa,
  Sensors,
  WarningAmber,
  ErrorOutline,
} from '@mui/icons-material';
import { resourcesData } from '../../data/homestead/index.js';
import { useMicrogridTelemetry } from '../../hooks/useMicrogridTelemetry.js';
import { ConfigureDispatchPolicyDrawer, ManualTelemetryIngestDrawer } from '../microgrid/index.js';

export default function ResourcesPage() {
  const { telemetry, alerts, connectionStatus, acceptIngest } = useMicrogridTelemetry();
  const [dispatchDrawerOpen, setDispatchDrawerOpen] = useState(false);
  const [manualIngestOpen, setManualIngestOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState('');

  const handlePolicyUpdated = (newPolicy) => {
    setToastMsg(`Dispatch policy updated: mode=${newPolicy.solarDumpMode}, floor=${newPolicy.batteryFloorReservePercent}%`);
  };

  const handleTelemetryIngested = (snapshot) => {
    acceptIngest(snapshot);
    setToastMsg(`Telemetry ingested: Solar ${snapshot.solarGenerationKw} kW, Battery ${snapshot.batterySoC}%, Cistern ${snapshot.cisternTotalLiters} L`);
  };

  const getStatusChipProps = () => {
    if (connectionStatus === 'STREAMING') {
      return { label: '● SSE Stream: LIVE', bgcolor: 'hsl(var(--primary)/0.15)', color: 'hsl(var(--foreground))' };
    }
    if (connectionStatus === 'POLLING') {
      return { label: '● REST Polling: 10s', bgcolor: 'rgba(2,132,199,0.15)', color: '#0369A1' };
    }
    const labels = { DEMO: 'Demo telemetry', CONNECTING: 'Connecting to telemetry', STALE: 'Telemetry disconnected' };
    return { label: labels[connectionStatus], bgcolor: 'rgba(245,158,11,0.15)', color: '#B45309' };
  };

  const statusChip = getStatusChipProps();

  return (
    <>
      <Head>
        <title>Terra Interface — Resources (What resources are available?)</title>
      </Head>

      {/* HEADER */}
      <Box sx={{ mb: 3.5, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: '#D97706', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              04. Resource Autonomy • What resources are available?
            </Typography>
            <Chip
              label={statusChip.label}
              size="small"
              sx={{ bgcolor: statusChip.bgcolor, color: statusChip.color, fontWeight: 800, fontSize: '0.72rem' }}
            />
            {telemetry?.timestamp && (
              <Typography variant="caption">
                {connectionStatus === 'STALE' ? 'Last known reading' : 'Reading time'}{' '}
                <time dateTime={telemetry.timestamp}>{new Date(telemetry.timestamp).toLocaleString()}</time>
              </Typography>
            )}
            {telemetry?.dumpLoad?.isActive && (
              <Chip
                label={`⚡ Dump Load: ${telemetry.dumpLoad.targetAppliance}`}
                size="small"
                sx={{ bgcolor: 'rgba(245,158,11,0.15)', color: '#D97706', fontWeight: 800, fontSize: '0.72rem' }}
              />
            )}
            {telemetry?.loadSheddingActive && (
              <Chip
                label="⚠ Load Shedding Active"
                size="small"
                sx={{ bgcolor: 'rgba(239,68,68,0.15)', color: '#DC2626', fontWeight: 800, fontSize: '0.72rem' }}
              />
            )}
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em' }}>
            Homestead Resource Reserves & Flows
          </Typography>
          <Typography variant="body1" sx={{ color: 'hsl(var(--muted-foreground))', maxWidth: 700 }}>
            Real-time balance of clean solar electricity, captured monsoon rainwater, long-term preserved food pantry, and regenerative biological circular assets.
          </Typography>
        </Box>

        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            onClick={() => setManualIngestOpen(true)}
            startIcon={<Sensors />}
            sx={{
              borderRadius: 1.5,
              borderColor: 'hsl(var(--foreground)/0.3)',
              color: 'hsl(var(--foreground))',
              fontWeight: 700,
              fontSize: '0.85rem',
              textTransform: 'none',
              '&:hover': { bgcolor: 'hsl(var(--foreground)/0.04)', borderColor: 'hsl(var(--foreground))' },
            }}
          >
            Ingest Probe Telemetry
          </Button>

          <Button
            variant="contained"
            onClick={() => setDispatchDrawerOpen(true)}
            startIcon={<Tune />}
            sx={{
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--primary))',
              color: 'hsl(var(--primary-foreground)) !important',
              fontWeight: 700,
              fontSize: '0.85rem',
              textTransform: 'none',
              boxShadow: '0 4px 14px hsl(var(--primary)/0.2)',
              '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' },
            }}
          >
            Configure Dispatch Policy
          </Button>
        </Box>
      </Box>

      {/* ACTIVE PROTECTION ALERTS BANNER */}
      {alerts && alerts.length > 0 && (
        <Box sx={{ mb: 3 }}>
          {alerts.map((alt) => (
            <Paper
              key={alt.id}
              elevation={0}
              sx={{
                p: 2,
                mb: 1.5,
                borderRadius: 1.5,
                bgcolor: alt.severity === 'CRITICAL' ? 'rgba(239,68,68,0.08)' : alt.severity === 'WARNING' ? 'rgba(245,158,11,0.08)' : 'rgba(2,132,199,0.08)',
                border: alt.severity === 'CRITICAL' ? '1px solid rgba(239,68,68,0.3)' : alt.severity === 'WARNING' ? '1px solid rgba(245,158,11,0.3)' : '1px solid rgba(2,132,199,0.3)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                {alt.severity === 'CRITICAL' ? (
                  <ErrorOutline sx={{ color: '#DC2626' }} />
                ) : (
                  <WarningAmber sx={{ color: '#D97706' }} />
                )}
                <Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: alt.severity === 'CRITICAL' ? '#991B1B' : '#92400E' }}>
                    {alt.title}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                    {alt.message}
                  </Typography>
                </Box>
              </Box>
              <Chip
                label={alt.parameterValue}
                size="small"
                sx={{
                  bgcolor: alt.severity === 'CRITICAL' ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                  color: alt.severity === 'CRITICAL' ? '#DC2626' : '#D97706',
                  fontWeight: 800,
                  borderRadius: 1.5,
                }}
              />
            </Paper>
          ))}
        </Box>
      )}

      {/* 4 CORE RESOURCE PILLARS */}
      {!telemetry && <Alert severity="info">No telemetry reading available.</Alert>}
      {telemetry && (
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {/* PILLAR 1: CLEAN ENERGY */}
        <Grid item xs={12} lg={6}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 4px 14px hsl(var(--foreground)/0.05)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 42, height: 42, borderRadius: 1.5, bgcolor: 'rgba(217, 119, 6, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Bolt sx={{ color: '#D97706', fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    Solar PV & LiFePO4 Microgrid
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>
                    5.2 kWp Bifacial Rooftop Array • 8 kW Hybrid Inverter
                  </Typography>
                </Box>
              </Box>
              <Chip
                label={telemetry.batteryVoltage ? `${telemetry.batteryVoltage}V • ${telemetry.batteryHealthStatus}` : 'Grid-Isolated Stable'}
                size="small"
                sx={{ bgcolor: 'hsl(var(--primary)/0.12)', color: 'hsl(var(--foreground))', fontWeight: 700, borderRadius: 1.5 }}
              />
            </Box>

            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={6} sm={3}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>Solar Output</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#D97706' }}>
                    {telemetry.solarGenerationKw} kW
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>AC Load</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    {telemetry.inverterLoadWatts} W
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>Battery SoC</Typography>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 800,
                      color: telemetry.batterySoC < 20 ? '#EF4444' : 'hsl(var(--primary))',
                    }}
                  >
                    {telemetry.batterySoC}%
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>Autonomy Left</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#0284C7' }}>
                    {telemetry.autonomyHours}h
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            {/* Battery SoC Progress Gauge */}
            <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', mb: 2, border: '1px solid hsl(var(--foreground)/0.06)' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--muted-foreground))' }}>
                  15.3 kWh LiFePO4 Storage Bank
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 800, color: telemetry.batterySoC < 20 ? '#EF4444' : 'hsl(var(--primary))' }}>
                  {telemetry.batterySoC}% SoC ({telemetry.batteryCurrentAmps > 0 ? `+${telemetry.batteryCurrentAmps}A Charging` : `${telemetry.batteryCurrentAmps}A Draw`})
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={telemetry.batterySoC}
                sx={{
                  height: 8,
                  borderRadius: 1.5,
                  bgcolor: 'hsl(var(--foreground)/0.1)',
                  '& .MuiLinearProgress-bar': {
                    bgcolor: telemetry.batterySoC < 20 ? '#EF4444' : telemetry.batterySoC >= 95 ? '#D97706' : 'hsl(var(--primary))',
                    borderRadius: 1.5,
                  },
                }}
              />
            </Box>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))', mb: 1.5 }}>
              Homestead Power Consumer Breakdown
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2, mt: 'auto' }}>
              {(resourcesData.energy?.loads || []).map((load, idx) => (
                <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.2, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.05)' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'hsl(var(--foreground))' }}>{load.name}</Typography>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>{load.power}</Typography>
                    <Chip label={load.share} size="small" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, bgcolor: 'rgba(217, 119, 6, 0.12)', color: '#B45309', borderRadius: 1 }} />
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* PILLAR 2: HYDROLOGICAL RESILIENCE */}
        <Grid item xs={12} lg={6}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 4px 14px hsl(var(--foreground)/0.05)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 42, height: 42, borderRadius: 1.5, bgcolor: 'rgba(2, 132, 199, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Opacity sx={{ color: '#0284C7', fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    Rainwater Catchment & Closed Loop
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>
                    140 m² Catchment Roof • 12,000 L Storage Capacity
                  </Typography>
                </Box>
              </Box>
              <Chip label="Purity: 42 ppm TDS" size="small" sx={{ bgcolor: 'rgba(2,132,199,0.12)', color: '#0369A1', fontWeight: 700, borderRadius: 1.5 }} />
            </Box>

            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={6} sm={3}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>Stored Water</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: '#0284C7' }}>
                    {telemetry.cisternTotalLiters} L
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>Cistern Level</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    {telemetry.cisternPercentFull}%
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>Bio-Pond DO</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: telemetry.dissolvedOxygenMgL < 5 ? '#EF4444' : 'hsl(var(--primary))' }}>
                    {telemetry.dissolvedOxygenMgL} mg/L
                  </Typography>
                </Box>
              </Grid>
              <Grid item xs={6} sm={3}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>Water Buffer</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    {telemetry.waterAutonomyDays}d
                  </Typography>
                </Box>
              </Grid>
            </Grid>

            {/* Cistern Storage Level Progress */}
            <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', mb: 2, border: '1px solid hsl(var(--foreground)/0.06)' }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--muted-foreground))' }}>
                  3-Bay Cistern Array (12,000 L)
                </Typography>
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#0284C7' }}>
                  {telemetry.cisternTotalLiters} L / 12,000 L ({telemetry.cisternPercentFull}%)
                </Typography>
              </Box>
              <LinearProgress
                variant="determinate"
                value={telemetry.cisternPercentFull}
                sx={{
                  height: 8,
                  borderRadius: 1.5,
                  bgcolor: 'rgba(2,132,199,0.1)',
                  '& .MuiLinearProgress-bar': { bgcolor: '#0284C7', borderRadius: 1.5 },
                }}
              />
            </Box>

            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))', mb: 1.5 }}>
              Hydrological Storage Streams
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.2, mt: 'auto' }}>
              {(resourcesData.water?.streams || []).map((stream, idx) => (
                <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.2, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.05)' }}>
                  <Typography variant="body2" sx={{ fontWeight: 600, color: 'hsl(var(--foreground))' }}>{stream.name}</Typography>
                  <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
                    <Typography variant="caption" sx={{ color: '#0284C7', fontWeight: 700 }}>{stream.level}</Typography>
                    <Chip label={stream.status} size="small" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, bgcolor: 'rgba(2, 132, 199, 0.12)', color: '#0284C7', borderRadius: 1 }} />
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      )}

      {/* LOWER 2 RESOURCE SECTIONS: FOOD RESERVES & CIRCULAR CYCLES */}

      <Grid container spacing={3}>
        {/* Food Pantry & Long-term Reserves */}
        <Grid item xs={12} lg={6}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 4px 14px hsl(var(--foreground)/0.05)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: 1.5, bgcolor: 'hsl(var(--primary)/0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Kitchen sx={{ color: 'hsl(var(--primary))', fontSize: 22 }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    Food Reserves & Seed Vault
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                    12.5 Weeks Continuous Food Security Reserve
                  </Typography>
                </Box>
              </Box>
              <Chip label="74 Heirloom Seeds" size="small" sx={{ bgcolor: 'hsl(var(--primary)/0.15)', color: 'hsl(var(--foreground))', fontWeight: 700, borderRadius: 1.5 }} />
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
              {(resourcesData.foodReserves?.categories || []).map((cat, idx) => (
                <Box key={idx} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.05)' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2 }}>
                    <Spa sx={{ color: 'hsl(var(--primary))', fontSize: 18 }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>{cat.name}</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>{cat.stock}</Typography>
                    <Chip label={cat.status} size="small" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, bgcolor: 'hsl(var(--primary)/0.12)', color: 'hsl(var(--foreground))', borderRadius: 1 }} />
                  </Box>
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Circular Resources & Soil Amendments */}
        <Grid item xs={12} lg={6}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.1)',
              boxShadow: '0 4px 14px hsl(var(--foreground)/0.05)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: 1.5, bgcolor: 'hsl(var(--primary)/0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Loop sx={{ color: 'hsl(var(--primary))', fontSize: 22 }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    Circular Bio-Assets & Compost
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                    Zero-Waste Regenerative Soil & Protein Loops
                  </Typography>
                </Box>
              </Box>
              <Chip label="98.2% Diverted" size="small" sx={{ bgcolor: 'hsl(var(--primary)/0.15)', color: 'hsl(var(--foreground))', fontWeight: 700, borderRadius: 1.5 }} />
            </Box>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={6}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>Mature Bokashi Compost</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>{resourcesData.circularEcosystem?.compostMaturedKg || 480} kg</Typography>
                </Box>
              </Grid>
              <Grid item xs={6}>
                <Box sx={{ p: 1.5, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.06)' }}>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>BSF Live Feed Output</Typography>
                  <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--primary))' }}>{resourcesData.circularEcosystem?.bsfLarvaeYieldKgDay || 1.8} kg/day</Typography>
                </Box>
              </Grid>
            </Grid>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {(resourcesData.circularEcosystem?.cycles || []).map((cyc, idx) => (
                <Box key={idx} sx={{ p: 1.2, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                    {cyc.source} &rarr; {cyc.destination}
                  </Typography>
                  <Chip label={cyc.rate} size="small" sx={{ height: 18, fontSize: '0.65rem', fontWeight: 700, bgcolor: 'hsl(var(--primary)/0.12)', color: 'hsl(var(--foreground))', borderRadius: 1 }} />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* DRAWERS: CONFIGURE DISPATCH POLICY & MANUAL INGEST */}
      <ConfigureDispatchPolicyDrawer
        open={dispatchDrawerOpen}
        onClose={() => setDispatchDrawerOpen(false)}
        onPolicyUpdated={handlePolicyUpdated}
      />
      <ManualTelemetryIngestDrawer
        open={manualIngestOpen}
        onClose={() => setManualIngestOpen(false)}
        onTelemetryIngested={handleTelemetryIngested}
      />

      {/* SNACKBAR */}
      <Snackbar
        open={Boolean(toastMsg)}
        autoHideDuration={4000}
        onClose={() => setToastMsg('')}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert onClose={() => setToastMsg('')} severity="success" sx={{ borderRadius: 1.5, bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground))', fontWeight: 600 }}>
          {toastMsg}
        </Alert>
      </Snackbar>
    </>
  );
}
