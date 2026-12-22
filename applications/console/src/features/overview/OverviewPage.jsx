import React, { useState } from 'react';
import { useDashboard } from '../../hooks/useDashboard.js';
import Head from '../../components/shared/PageHead.jsx';
import Link from '../../components/shared/AppLink.jsx';
import { useTia } from '../../context/TiaContext.jsx';

import {
  Box,
  Grid,
  Typography,
  Paper,
  Chip,
  Button,
  LinearProgress,
  Tooltip,
  Divider,
  Snackbar,
  Alert,
  AlertTitle
} from '@mui/material';
import {
  Spa,
  Bolt,
  Opacity,
  Agriculture,
  Loop,
  Psychology,
  ArrowForward,
  TrendingUp,
  CheckCircle,
  PlayArrow,
  WbSunny,
  Thermostat
} from '@mui/icons-material';
import IsometricHomesteadHero from '../../components/isometric/IsometricHomesteadHero.js';
import { homesteadProfile, homesteadZones, productionData, resourcesData, intelligenceData } from '../../data/homestead/index.js';
import DataSourceBadge from '../../components/ui/DataSourceBadge.js';

export default function OverviewPage() {
  const { openTia } = useTia();
  const overview = useDashboard('overview');
  const summary = overview.data;
  const hasSummary = Number.isFinite(summary?.selfSufficiency?.value);
  const stats = Array.isArray(summary?.stats) ? summary.stats : [];
  const [selectedZoneId, setSelectedZoneId] = useState('zone-1');
  const [actionNotice, setActionNotice] = useState(null);

  const handleQuickAction = (msg) => {
    setActionNotice(msg);
  };

  return (
    <>
      <Head>
        <title>Terra Interface — Overview (What is happening?)</title>
      </Head>

      {/* PAGE HEADER: Clear Answer to "What is happening?" */}
      <Box sx={{ mb: 3.5, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1.5, mb: 0.5 }}>
            <Typography variant="caption" sx={{ color: 'hsl(var(--primary))', fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
              01. System Overview • What is happening?
            </Typography>
            <Chip
              label={hasSummary ? 'Farm summary' : 'Overview'}
              size="small"
              sx={{ bgcolor: 'hsl(var(--primary)/0.14)', color: 'hsl(var(--foreground))', fontWeight: 700, fontSize: '0.72rem' }}
            />
          </Box>
          <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em' }}>
            {summary?.farm?.name ?? "Vincent's Farm"} Ecosystem Status
          </Typography>
          <Typography variant="body1" sx={{ color: 'hsl(var(--muted-foreground))', maxWidth: 680 }}>
            {hasSummary && <>Overall self-sufficiency: {summary.selfSufficiency.value}%</>}
          </Typography>
        </Box>

        {/* Minimal Quick Actions */}
        <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
          <Button
            variant="outlined"
            startIcon={<Opacity />}
            onClick={() => handleQuickAction("Simulation: 15-minute drip cycle for Zone 4 keyhole beds.")}
            sx={{
              borderRadius: 1.5,
              borderColor: 'hsl(var(--foreground)/0.2)',
              color: 'hsl(var(--foreground))',
              bgcolor: 'hsl(var(--card))',
              fontWeight: 700,
              fontSize: '0.85rem',
              textTransform: 'none',
              '&:hover': { bgcolor: 'hsl(var(--secondary))', borderColor: 'hsl(var(--foreground))' }
            }}
          >
            Simulate Drip
          </Button>

          <Button
            variant="contained"
            onClick={() => openTia("Berikan ringkasan ekosistem Vincent's Farm hari ini")}
            startIcon={<Psychology sx={{ color: 'hsl(var(--primary-foreground))' }} />}
            sx={{
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--primary))',
              color: 'hsl(var(--primary-foreground)) !important',
              fontWeight: 700,
              fontSize: '0.85rem',
              textTransform: 'none',
              boxShadow: '0 4px 14px hsl(var(--primary)/0.25)',
              '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' }
            }}
          >
            Ask Terra AI
          </Button>
        </Box>
      </Box>

      {overview.isLoading && <Typography role="status">Loading farm summary…</Typography>}
      {overview.error && (
        <Alert severity="error" action={<Button onClick={overview.refetch}>Retry</Button>}>
          <AlertTitle>Failed to load farm summary.</AlertTitle>
          {overview.error.message || 'An unexpected error occurred. Please try again.'}
          {overview.error.statusCode > 0 && (
            <Typography variant="caption" sx={{ display: 'block', mt: 0.5 }}>
              HTTP {overview.error.statusCode}
            </Typography>
          )}
        </Alert>
      )}
      {overview.isSuccess && !hasSummary && !stats.length && <Alert severity="info">No farm summary available.</Alert>}
      {!overview.error && stats.length > 0 && (
        <Box component="ul" aria-label="Farm summary" sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, pl: 2 }}>
          {stats.map(stat => <li key={stat.id}>{stat.title}: {stat.value}</li>)}
        </Box>
      )}

      {/* DATA INTEGRITY & PROVENANCE BAR */}
      <Box
        sx={{
          mb: 2.5,
          p: 1.5,
          borderRadius: 1.5,
          bgcolor: 'hsl(var(--card)/0.95)',
          backdropFilter: 'blur(8px)',
          border: '1px solid hsl(var(--foreground)/0.08)',
          boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Typography variant="caption" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
            Master Plan Reference
          </Typography>
          <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
            The cards below show master plan reference values.
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, flexWrap: 'wrap' }}>
          <DataSourceBadge source="DEMO" size="small" />
        </Box>
      </Box>

      {/* SELF-SUFFICIENCY METRICS RIBBON */}
      <Grid container spacing={2.5} sx={{ mb: 3.5 }}>
        {[
          {
            label: 'Overall Homestead Autonomy',
            value: `${homesteadProfile.overallAutonomy}%`,
            sub: 'Target 95% • +1.8% this month',
            color: 'hsl(var(--primary))',
            bg: 'hsl(var(--primary)/0.08)',
            icon: <Loop sx={{ color: 'hsl(var(--primary))' }} />,
            progress: homesteadProfile.overallAutonomy,
            dataSource: 'DEMO',
          },
          {
            label: 'Food Self-Sufficiency',
            value: `${homesteadProfile.metrics.foodAutonomy}%`,
            sub: '168.4 kg yield harvested MTD',
            color: 'hsl(var(--foreground))',
            bg: 'hsl(var(--foreground)/0.08)',
            icon: <Spa sx={{ color: 'hsl(var(--foreground))' }} />,
            progress: 86.4,
            dataSource: 'DEMO',
          },
          {
            label: 'Clean Energy Independence',
            value: `${homesteadProfile.metrics.energyIndependence}%`,
            sub: '15.3 kWh LiFePO4 • 18.4h buffer',
            color: '#D97706',
            bg: 'rgba(217, 119, 6, 0.08)',
            icon: <Bolt sx={{ color: '#D97706' }} />,
            progress: 100,
            dataSource: 'DEMO',
          },
          {
            label: 'Water Circular Reserve',
            value: `${homesteadProfile.metrics.waterSelfSufficiency}%`,
            sub: '10,400 L stored • 30.5 days left',
            color: '#0284C7',
            bg: 'rgba(2, 132, 199, 0.08)',
            icon: <Opacity sx={{ color: '#0284C7' }} />,
            progress: 92.5,
            dataSource: 'DEMO',
          }
        ].map((card, idx) => (
          <Grid item xs={12} sm={6} md={3} key={idx}>
            <Paper
              elevation={0}
              sx={{
                p: 2.5,
                borderRadius: 1.5,
                bgcolor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--foreground)/0.1)',
                boxShadow: '0 4px 14px hsl(var(--foreground)/0.05)',
                transition: 'all 0.25s ease',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: '0 8px 20px hsl(var(--foreground)/0.08)',
                }
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
                <Box
                  sx={{
                    width: 40,
                    height: 40,
                    borderRadius: 2.5,
                    bgcolor: card.bg,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  {card.icon}
                </Box>
                <DataSourceBadge
                  source={card.dataSource}
                  size="small"
                />
              </Box>

              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600, display: 'block', mb: 0.5 }}>
                {card.label}
              </Typography>
              <Typography variant="h4" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', letterSpacing: '-0.02em', mb: 0.8 }}>
                {card.value}
              </Typography>

              <LinearProgress
                variant="determinate"
                value={card.progress}
                sx={{
                  height: 6,
                  borderRadius: 3,
                  bgcolor: 'hsl(var(--foreground)/0.08)',
                  mb: 1,
                  '& .MuiLinearProgress-bar': {
                    bgcolor: card.color,
                    borderRadius: 3,
                  }
                }}
              />
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>
                {card.sub}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {/* HERO SECTION: ISOMETRIC 3D HOMESTEAD MODEL */}
      <Box sx={{ mb: 3.5 }}>
        <IsometricHomesteadHero
          activeZoneId={selectedZoneId}
          onSelectZone={(id) => setSelectedZoneId(id)}
        />
      </Box>

      {/* LOWER SECTION: AI INSIGHTS, PREDICTIONS & ECOSYSTEM HEALTH */}
      <Grid container spacing={3}>
        {/* Left: AI Strategic Insights & Predictions */}
        <Grid item xs={12} lg={7}>
          {/* AI Banner */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--primary)/0.25)',
              boxShadow: '0 4px 14px hsl(var(--foreground)/0.05)',
              mb: 3,
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, flexWrap: 'wrap', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 1.5,
                    bgcolor: 'hsl(var(--primary)/0.15)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Psychology sx={{ color: 'hsl(var(--foreground))', fontSize: 22 }} />
                </Box>
                <Box>
                  <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                    Terra AI Daily Insight
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                    Example optimization for Vincent's Farm
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DataSourceBadge source="DEMO" size="small" />
                <Chip
                  label="High Value Opportunity"
                  size="small"
                  sx={{ bgcolor: 'hsl(var(--primary)/0.15)', color: 'hsl(var(--foreground))', fontWeight: 700, borderRadius: 1.5 }}
                />
              </Box>
            </Box>

            <Typography variant="body1" sx={{ color: 'hsl(var(--foreground))', fontWeight: 500, mb: 2, lineHeight: 1.6 }}>
              "Solar generation will surpass storage capacity between 11:30 and 14:00 (est. +4.2 kWh surplus). Recommend auto-dispatching surplus energy to top off Cistern #3 via the deep well pump and running the mushroom dehydrator in Zone 7."
            </Typography>

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', flexWrap: 'wrap' }}>
              <Button
                variant="contained"
                onClick={() => handleQuickAction("Simulation: dispatch surplus solar energy at 11:30 AM.")}
                sx={{
                  bgcolor: 'hsl(var(--primary))',
                  color: 'hsl(var(--primary-foreground)) !important',
                  borderRadius: 1.5,
                  textTransform: 'none',
                  fontWeight: 700,
                  fontSize: '0.82rem',
                  boxShadow: '0 2px 8px hsl(var(--primary)/0.2)',
                  '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' }
                }}
              >
                Simulate Solar Dispatch
              </Button>
              <Link href="/intelligence">
                <Button
                  endIcon={<ArrowForward fontSize="small" />}
                  sx={{ color: 'hsl(var(--foreground))', textTransform: 'none', fontWeight: 700, fontSize: '0.82rem', borderRadius: 1.5 }}
                >
                  View All Recommendations
                </Button>
              </Link>
            </Box>
          </Paper>

          {/* Production Predictions Radar */}
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.08)',
              boxShadow: '0 4px 14px hsl(var(--foreground)/0.05)',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2.5, flexWrap: 'wrap', gap: 1 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                  Upcoming Harvest & Production Predictions
                </Typography>
                <Typography variant="body2" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                  Forecasted biological yields based on growth stages and climate sensors.
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DataSourceBadge source="DEMO" size="small" />
                <Chip
                  icon={<TrendingUp fontSize="small" />}
                  label="32.4 kg This Week"
                  size="small"
                  sx={{ bgcolor: 'hsl(var(--primary)/0.12)', color: 'hsl(var(--foreground))', fontWeight: 700, borderRadius: 1.5 }}
                />
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {productionData.activeBatches.slice(0, 3).map((batch) => (
                <Box
                  key={batch.id}
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--foreground)/0.06)',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                        {batch.crop}
                      </Typography>
                      <Chip
                        label={batch.zone.split(':')[0]}
                        size="small"
                        sx={{ height: 20, fontSize: '0.68rem', bgcolor: 'hsl(var(--foreground)/0.08)', color: 'hsl(var(--foreground))', borderRadius: 1 }}
                      />
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--primary))' }}>
                      Est. {batch.targetYield}
                    </Typography>
                  </Box>

                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.8 }}>
                    <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                      Stage: {batch.stage} • ETA {batch.estimatedHarvest}
                    </Typography>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                      {batch.progress}% ready
                    </Typography>
                  </Box>

                  <LinearProgress
                    variant="determinate"
                    value={batch.progress}
                    sx={{
                      height: 6,
                      borderRadius: 1.5,
                      bgcolor: 'hsl(var(--foreground)/0.08)',
                      '& .MuiLinearProgress-bar': {
                        bgcolor: batch.progress > 85 ? 'hsl(var(--primary))' : 'hsl(var(--primary))',
                        borderRadius: 1.5,
                      }
                    }}
                  />
                </Box>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Right: Ecosystem Health Analysis & Zone Telemetry */}
        <Grid item xs={12} lg={5}>
          <Paper
            elevation={0}
            sx={{
              p: 3,
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--card))',
              border: '1px solid hsl(var(--foreground)/0.08)',
              boxShadow: '0 4px 14px hsl(var(--foreground)/0.05)',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2, flexWrap: 'wrap', gap: 1 }}>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                  Ecosystem Health Telemetry
                </Typography>
                <Typography variant="body2" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                  Example microclimate and biosensor readings
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <DataSourceBadge source="DEMO" size="small" />
                <Chip
                  label="98% Stability"
                  size="small"
                  sx={{ bgcolor: 'hsl(var(--primary)/0.15)', color: 'hsl(var(--foreground))', fontWeight: 800, borderRadius: 1.5 }}
                />
              </Box>
            </Box>

            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mb: 3 }}>
              {/* Hydroponics & Aquaponic Vitality */}
              <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: '#F0F7FB', border: '1px solid rgba(2, 132, 199, 0.15)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#0369A1' }}>
                      Hydroponic / Vertical Garden & Sump
                    </Typography>
                    <DataSourceBadge source="DEMO" size="small" />
                  </Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#0284C7' }}>
                    DO 6.8 mg/L • pH 6.2 • EC 1.6
                  </Typography>
                </Box>
                <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block' }}>
                  Water Temp 24.8°C • 480 Vertical NFT positions active • Root oxygenation optimal.
                </Typography>
              </Box>

              {/* TOGA Living Soil & Agroforestry */}
              <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: 'hsl(var(--secondary))', border: '1px solid hsl(var(--primary)/0.15)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                      TOGA Garden & Living Soil Beds
                    </Typography>
                    <DataSourceBadge source="DEMO" size="small" />
                  </Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--primary))' }}>
                    Moisture 36% • Organic 9.4%
                  </Typography>
                </Box>
                <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block' }}>
                  Biochar-rich root zone with active Bokashi humus mulch under medicinal ginger and turmeric canopy.
                </Typography>
              </Box>

              {/* Energy Storage Hub - Gudang & Utilitas */}
              <Box sx={{ p: 2, borderRadius: 1.5, bgcolor: 'hsl(var(--background))', border: '1px solid rgba(217, 119, 6, 0.15)' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#B45309' }}>
                      Gudang & Utilitas Inverter Core
                    </Typography>
                    <DataSourceBadge source="DEMO" size="small" />
                  </Box>
                  <Typography variant="caption" sx={{ fontWeight: 700, color: '#D97706' }}>
                    15.3 kWh • 91% SoC
                  </Typography>
                </Box>
                <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block' }}>
                  18.4 hours continuous autonomy stored. 2-level utility hub routing solar generation.
                </Typography>
              </Box>
            </Box>

            {/* Link to Full Map */}
            <Box sx={{ mt: 'auto', pt: 2, borderTop: '1px solid hsl(var(--foreground)/0.08)' }}>
              <Link href="/map">
                <Button
                  fullWidth
                  variant="outlined"
                  endIcon={<ArrowForward />}
                  sx={{
                    borderRadius: 1.5,
                    borderColor: 'hsl(var(--foreground)/0.2)',
                    color: 'hsl(var(--foreground))',
                    py: 1.2,
                    textTransform: 'none',
                    fontWeight: 700,
                    '&:hover': { bgcolor: 'hsl(var(--secondary))', borderColor: 'hsl(var(--foreground))' }
                  }}
                >
                  Explore Interactive 300 m² Site Map
                </Button>
              </Link>
            </Box>
          </Paper>
        </Grid>
      </Grid>

      {/* ACTION FEEDBACK SNACKBAR */}
      <Snackbar
        key={actionNotice}
        open={Boolean(actionNotice)}
        autoHideDuration={4000}
        onClose={(_, reason) => {
          if (reason !== 'clickaway') setActionNotice(null);
        }}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setActionNotice(null)}
          severity="info"
          sx={{
            borderRadius: 1.5,
            bgcolor: 'hsl(var(--foreground))',
            color: 'hsl(var(--primary-foreground))',
            fontWeight: 600,
            '& .MuiAlert-icon': { color: 'hsl(var(--primary))' }
          }}
        >
          {actionNotice}
        </Alert>
      </Snackbar>
    </>
  );
}
