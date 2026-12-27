import React from 'react';
import { Box, Typography, Chip, Button, Divider, Drawer, IconButton } from '@mui/material';
import { Close, Spa, Egg, RestaurantMenu, Opacity, SetMeal } from '@mui/icons-material';

export default function RecordDetailDrawer({
  open,
  onClose,
  selectedRecord,
  activeModule,
  onOpenHarvest,
  onOpenEggHarvest,
  onOpenLivestockFeed,
  onOpenWaterTest,
  onOpenFishFeed,
}) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 440 },
          p: 3,
          bgcolor: 'hsl(var(--card))',
          borderLeft: '1px solid hsl(var(--foreground)/0.1)',
        },
      }}
    >
      {selectedRecord && (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1.5 }}>
            <Chip
              label={selectedRecord.code || 'RECORD'}
              size="small"
              sx={{
                bgcolor: 'hsl(var(--foreground)/0.08)',
                color: 'hsl(var(--foreground))',
                fontWeight: 800,
              }}
            />
            <IconButton onClick={onClose} size="small">
              <Close fontSize="small" />
            </IconButton>
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 0.5 }}>
            {selectedRecord.name || selectedRecord.breed}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600, display: 'block', mb: 2 }}
          >
            Location: {selectedRecord.zone || selectedRecord.location || "Vincent's Farm"}
          </Typography>

          <Divider sx={{ mb: 2 }} />

          {selectedRecord.status && (
            <Box sx={{ p: 1.5, borderRadius: 2.5, bgcolor: 'hsl(var(--background))', mb: 2 }}>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block' }}>
                Universal Batch State
              </Typography>
              <Typography variant="subtitle1" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                {selectedRecord.status}
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                Timeline: {selectedRecord.startDate} &rarr; {selectedRecord.expectedEndDate}
              </Typography>
            </Box>
          )}

          {selectedRecord.harvests && activeModule === 'cultivation' && (
            <Button
              fullWidth
              variant="outlined"
              size="small"
              startIcon={<Spa />}
              onClick={() => onOpenHarvest(selectedRecord)}
              sx={{
                borderRadius: 2.5,
                textTransform: 'none',
                fontWeight: 700,
                color: 'hsl(var(--primary))',
                borderColor: 'hsl(var(--primary))',
                '&:hover': { bgcolor: 'hsl(var(--primary)/0.08)', borderColor: 'hsl(var(--foreground))' },
                mb: 2.5,
              }}
            >
              + Log Harvest Output
            </Button>
          )}

          {activeModule === 'livestock' && (
            <Box sx={{ display: 'flex', gap: 1, mb: 2.5 }}>
              <Button
                fullWidth
                variant="outlined"
                size="small"
                startIcon={<Egg />}
                onClick={() => onOpenEggHarvest(selectedRecord)}
                sx={{
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontWeight: 700,
                  color: '#D97706',
                  borderColor: '#D97706',
                  '&:hover': { bgcolor: 'rgba(217, 119, 6, 0.08)', borderColor: '#B45309' },
                }}
              >
                Record Eggs
              </Button>
              <Button
                fullWidth
                variant="outlined"
                size="small"
                startIcon={<RestaurantMenu />}
                onClick={() => onOpenLivestockFeed(selectedRecord)}
                sx={{
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontWeight: 700,
                  color: 'hsl(var(--primary))',
                  borderColor: 'hsl(var(--primary))',
                  '&:hover': { bgcolor: 'hsl(var(--primary)/0.08)', borderColor: 'hsl(var(--foreground))' },
                }}
              >
                Log Feed
              </Button>
            </Box>
          )}

          {activeModule === 'aquaculture' && (
            <Box sx={{ display: 'flex', gap: 1, mb: 2.5 }}>
              <Button
                fullWidth
                variant="outlined"
                size="small"
                startIcon={<Opacity />}
                onClick={() => onOpenWaterTest(selectedRecord)}
                sx={{
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontWeight: 700,
                  color: '#2563EB',
                  borderColor: '#2563EB',
                  '&:hover': { bgcolor: 'rgba(37, 99, 235, 0.08)', borderColor: '#1D4ED8' },
                }}
              >
                Water Test
              </Button>
              <Button
                fullWidth
                variant="outlined"
                size="small"
                startIcon={<SetMeal />}
                onClick={() => onOpenFishFeed(selectedRecord)}
                sx={{
                  borderRadius: 2.5,
                  textTransform: 'none',
                  fontWeight: 700,
                  color: 'hsl(var(--primary))',
                  borderColor: 'hsl(var(--primary))',
                  '&:hover': { bgcolor: 'hsl(var(--primary)/0.08)', borderColor: 'hsl(var(--foreground))' },
                }}
              >
                Fish Feed
              </Button>
            </Box>
          )}

          {selectedRecord.harvests && selectedRecord.harvests.length > 0 && (
            <Box sx={{ mb: 2.5 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 1 }}>
                Recorded Batch Outputs ({selectedRecord.harvests.length})
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                {selectedRecord.harvests.map((h, idx) => (
                  <Box
                    key={idx}
                    sx={{
                      p: 1.2,
                      borderRadius: 2,
                      bgcolor: 'hsl(var(--secondary))',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                    }}
                  >
                    <Box>
                      <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                        {h.date}
                      </Typography>
                      <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block' }}>
                        Grade: {h.grade || 'Prime'}
                      </Typography>
                    </Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--primary))' }}>
                      {h.quantity} {h.unit}
                    </Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          )}

          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 1 }}>
            Operational Audit History
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, overflowY: 'auto', flexGrow: 1 }}>
            {(
              selectedRecord.history || [
                { date: '2026-11-12', action: 'Record initialized by steward Vincent', user: 'Vincent' },
              ]
            ).map((h, idx) => (
              <Box
                key={idx}
                sx={{
                  p: 1.2,
                  borderRadius: 2,
                  bgcolor: 'hsl(var(--background))',
                  borderLeft: '3px solid hsl(var(--primary))',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                  {h.action}
                  {h.notes && ` · ${h.notes}`}
                </Typography>
                <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block' }}>
                  {h.date} • {h.user}
                </Typography>
              </Box>
            ))}
          </Box>

          <Box sx={{ pt: 2, mt: 'auto', borderTop: '1px solid hsl(var(--foreground)/0.08)' }}>
            <Button
              fullWidth
              variant="outlined"
              onClick={onClose}
              sx={{
                borderRadius: 1.5,
                textTransform: 'none',
                fontWeight: 700,
                borderColor: 'hsl(var(--foreground)/0.2)',
                color: 'hsl(var(--foreground))',
              }}
            >
              Close Console
            </Button>
          </Box>
        </Box>
      )}
    </Drawer>
  );
}
