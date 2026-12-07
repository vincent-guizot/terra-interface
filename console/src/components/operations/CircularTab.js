import React from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Grid,
  LinearProgress
} from '@mui/material';
import {
  RestaurantMenu,
  CheckCircle
} from '@mui/icons-material';

export default function CircularTab({
  circular,
  setActiveBsfBatch,
  setBsfFeedDrawerOpen,
  setMaggotHarvestDrawerOpen,
  setActiveCompostBatch,
  setCompostTurnDrawerOpen
}) {
  return (
    <Grid container spacing={3}>
      {/* BSF Batches */}
      <Grid item xs={12} lg={6}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 1.5,
            bgcolor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--foreground)/0.1)',
            boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                BSF Bioconversion Batches (Maggot Harvest)
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                Stacked insect trays converting kitchen waste into 42% protein
              </Typography>
            </Box>
            <Button
              size="small"
              variant="contained"
              startIcon={<RestaurantMenu />}
              onClick={() => {
                setActiveBsfBatch(circular.bsfBatches[0] || null);
                setBsfFeedDrawerOpen(true);
              }}
              sx={{
                bgcolor: 'hsl(var(--primary))',
                color: 'hsl(var(--primary-foreground)) !important',
                borderRadius: 1.5,
                fontWeight: 700,
                textTransform: 'none',
                boxShadow: '0 2px 8px hsl(var(--primary)/0.2)',
                '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' },
              }}
            >
              + Feed Tray
            </Button>
          </Box>

          <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
            <Chip
              label="1.8 kg/day Live Protein"
              size="small"
              sx={{ bgcolor: 'rgba(245,158,11,0.15)', color: '#D97706', fontWeight: 800, borderRadius: 1.5 }}
            />
            <Chip
              label="96.6% Closed Loop"
              size="small"
              sx={{ bgcolor: 'hsl(var(--primary)/0.14)', color: 'hsl(var(--foreground))', fontWeight: 800, borderRadius: 1.5 }}
            />
          </Box>

          {circular.bsfBatches.map((bsf) => (
            <Box
              key={bsf.id}
              sx={{
                p: 2,
                borderRadius: 1.5,
                bgcolor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--foreground)/0.06)',
                mb: 2,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                  {bsf.name}
                </Typography>
                <Chip
                  label={bsf.status}
                  size="small"
                  sx={{ bgcolor: 'hsl(var(--primary)/0.14)', color: 'hsl(var(--foreground))', fontWeight: 800, borderRadius: 1 }}
                />
              </Box>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block', mb: 0.5 }}>
                Input: {bsf.initialQuantity} {bsf.unit} &rarr; Output: {bsf.larvaeYieldKg} kg high-protein prepupae
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block', mb: 1.5 }}>
                Efficiency: {bsf.feedConversionEfficiency}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  variant="contained"
                  startIcon={<CheckCircle />}
                  onClick={() => {
                    setActiveBsfBatch(bsf);
                    setMaggotHarvestDrawerOpen(true);
                  }}
                  sx={{
                    bgcolor: 'hsl(var(--primary))',
                    color: 'hsl(var(--primary-foreground)) !important',
                    borderRadius: 1.5,
                    textTransform: 'none',
                    fontWeight: 700,
                    fontSize: '0.75rem',
                    boxShadow: '0 2px 6px hsl(var(--primary)/0.2)',
                    '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' },
                  }}
                >
                  Harvest Prepupae
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<RestaurantMenu />}
                  onClick={() => {
                    setActiveBsfBatch(bsf);
                    setBsfFeedDrawerOpen(true);
                  }}
                  sx={{
                    borderRadius: 1.5,
                    textTransform: 'none',
                    color: 'hsl(var(--foreground))',
                    borderColor: 'hsl(var(--foreground)/0.3)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  Feed Scraps
                </Button>
              </Box>
            </Box>
          ))}
        </Paper>
      </Grid>

      {/* Compost Batches & Maturity */}
      <Grid item xs={12} lg={6}>
        <Paper
          elevation={0}
          sx={{
            p: 3,
            borderRadius: 1.5,
            bgcolor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--foreground)/0.1)',
            boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                Bokashi & Hot Compost Maturity Index
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                Aerobic windrows reaching 55–65°C pasteurization
              </Typography>
            </Box>
            <Chip
              label="480 kg Mature Humus"
              size="small"
              sx={{ bgcolor: 'hsl(var(--primary)/0.15)', color: 'hsl(var(--foreground))', fontWeight: 800, borderRadius: 1.5 }}
            />
          </Box>

          {circular.compostBatches.map((cmp) => (
            <Box
              key={cmp.id}
              sx={{
                p: 2,
                borderRadius: 1.5,
                bgcolor: 'hsl(var(--background))',
                border: '1px solid hsl(var(--foreground)/0.06)',
                mb: 2,
              }}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 0.5 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                  {cmp.name}
                </Typography>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 800, color: cmp.temperatureC >= 55 ? '#EF4444' : 'hsl(var(--primary))' }}
                >
                  {cmp.temperatureC}°C
                </Typography>
              </Box>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block', mb: 1 }}>
                Stage: {cmp.maturityStage} • Moisture {cmp.moisturePercent}%
              </Typography>
              <LinearProgress
                variant="determinate"
                value={cmp.maturityIndex}
                sx={{
                  height: 6,
                  borderRadius: 1.5,
                  mb: 1,
                  '& .MuiLinearProgress-bar': { bgcolor: 'hsl(var(--primary))', borderRadius: 1.5 },
                }}
              />
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block', mb: 1.5 }}>
                Recipe: {cmp.recipe}
              </Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  size="small"
                  variant="outlined"
                  onClick={() => {
                    setActiveCompostBatch(cmp);
                    setCompostTurnDrawerOpen(true);
                  }}
                  sx={{
                    borderRadius: 1.5,
                    textTransform: 'none',
                    color: 'hsl(var(--foreground))',
                    borderColor: 'hsl(var(--foreground)/0.3)',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                  }}
                >
                  Log Turn & Temp
                </Button>
              </Box>
            </Box>
          ))}
        </Paper>
      </Grid>
    </Grid>
  );
}
