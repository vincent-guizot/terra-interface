import React from 'react';
import { Box, Typography, Paper, Chip, Button, Grid, Drawer, IconButton, Divider } from '@mui/material';
import { Close, HelpOutline } from '@mui/icons-material';
import DataSourceBadge from '@/components/ui/DataSourceBadge.jsx';

export default function FacilityInspectorDrawer({ open, onClose, facility, onSimulateCalibration }) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 460 },
          p: 3,
          bgcolor: 'hsl(var(--card))',
          borderLeft: '1px solid hsl(var(--foreground)/0.1)',
        },
      }}
    >
      {facility && (
        <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%', overflowY: 'auto' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              <Chip
                label={facility.code}
                size="small"
                sx={{
                  bgcolor: `color-mix(in srgb, ${facility.color} 12.55%, transparent)`,
                  color: facility.color,
                  fontWeight: 800,
                  fontSize: '0.75rem',
                }}
              />
              <DataSourceBadge source={facility.dataSource} size="small" lastUpdated={facility.lastUpdated} />
            </Box>
            <IconButton onClick={onClose} size="small">
              <Close fontSize="small" />
            </IconButton>
          </Box>

          <Typography variant="h5" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 0.5 }}>
            {facility.name}
          </Typography>
          <Typography
            variant="caption"
            sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 700, display: 'block', mb: 2 }}
          >
            {facility.category} • {facility.location}
          </Typography>

          <Typography variant="body2" sx={{ color: 'hsl(var(--muted-foreground))', mb: 2.5, lineHeight: 1.6 }}>
            {facility.description}
          </Typography>

          <Divider sx={{ mb: 2.5 }} />

          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 1 }}>
            Spatial &amp; Structural Specification
          </Typography>
          <Paper
            elevation={0}
            sx={{
              p: 2,
              bgcolor: 'hsl(var(--background))',
              borderRadius: 1.5,
              border: '1px solid hsl(var(--foreground)/0.06)',
              mb: 2.5,
            }}
          >
            <Typography
              variant="caption"
              sx={{
                color: 'hsl(var(--muted-foreground))',
                display: 'block',
                fontWeight: 700,
                fontSize: '0.68rem',
                textTransform: 'uppercase',
              }}
            >
              Building Type
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))', mb: 1 }}>
              {facility.buildingType}
            </Typography>

            <Typography
              variant="caption"
              sx={{
                color: 'hsl(var(--muted-foreground))',
                display: 'block',
                fontWeight: 700,
                fontSize: '0.68rem',
                textTransform: 'uppercase',
              }}
            >
              Area / Dimensions
            </Typography>
            <Typography variant="body2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
              {facility.area}
            </Typography>
          </Paper>

          {facility.metrics && (
            <>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 1 }}>
                Operational Telemetry &amp; Status
              </Typography>
              <Grid container spacing={1.5} sx={{ mb: 2.5 }}>
                {Object.entries(facility.metrics).map(([key, val], idx) => (
                  <Grid item xs={6} key={idx}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 1.5,
                        bgcolor: 'hsl(var(--secondary))',
                        border: '1px solid hsl(var(--primary)/0.12)',
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          color: 'hsl(var(--muted-foreground))',
                          textTransform: 'capitalize',
                          display: 'block',
                          fontSize: '0.7rem',
                        }}
                      >
                        {key.replace(/([A-Z])/g, ' $1')}
                      </Typography>
                      <Typography variant="body2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                        {val}
                      </Typography>
                    </Box>
                  </Grid>
                ))}
              </Grid>
            </>
          )}

          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 1 }}>
            Connected Homestead Resources
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.8, mb: 2.5 }}>
            {(facility.relatedResources ?? []).map((res, idx) => (
              <Box key={idx} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ width: 6, height: 6, borderRadius: '50%', bgcolor: 'hsl(var(--primary))' }} />
                <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 700 }}>
                  {res}
                </Typography>
              </Box>
            ))}
          </Box>

          {facility.missingPlanDetails && facility.missingPlanDetails.length > 0 && (
            <Box
              sx={{
                p: 2,
                bgcolor: '#FFFBEB',
                borderRadius: 1.5,
                border: '1px solid rgba(245,158,11,0.25)',
                mb: 3,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.8 }}>
                <HelpOutline sx={{ color: '#D97706', fontSize: 18 }} />
                <Typography variant="caption" sx={{ fontWeight: 800, color: '#92400E', textTransform: 'uppercase' }}>
                  Master Plan Survey Note
                </Typography>
              </Box>
              {facility.missingPlanDetails.map((note, idx) => (
                <Typography
                  key={idx}
                  variant="caption"
                  sx={{ color: '#78350F', display: 'block', mb: 0.5, lineHeight: 1.4 }}
                >
                  • {note}
                </Typography>
              ))}
            </Box>
          )}

          <Box sx={{ mt: 'auto', pt: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button
              variant="contained"
              onClick={onSimulateCalibration}
              sx={{
                bgcolor: 'hsl(var(--primary))',
                color: 'hsl(var(--primary-foreground)) !important',
                borderRadius: 1.5,
                py: 1.2,
                fontWeight: 700,
                textTransform: 'none',
                '&:hover': { bgcolor: 'hsl(var(--foreground))' },
              }}
            >
              Simulate Calibration
            </Button>
          </Box>
        </Box>
      )}
    </Drawer>
  );
}
