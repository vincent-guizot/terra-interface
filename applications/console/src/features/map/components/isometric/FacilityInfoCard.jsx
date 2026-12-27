import React from 'react';
import { Box, Typography, Paper, IconButton, Button } from '@mui/material';
import { Close, ArrowForward } from '@mui/icons-material';
import DataSourceBadge from '@/components/ui/DataSourceBadge.jsx';

export default function FacilityInfoCard({ facility, icon, onClose, onInspect }) {
  if (!facility) return null;

  return (
    <Paper
      elevation={3}
      sx={{
        position: 'absolute',
        bottom: 16,
        left: 16,
        maxWidth: 360,
        p: 2.2,
        borderRadius: 1.5,
        bgcolor: 'hsl(var(--card)/0.98)',
        backdropFilter: 'blur(14px)',
        border: `1.5px solid ${facility.color || 'hsl(var(--foreground)/0.12)'}`,
        zIndex: 30,
        boxShadow: '0 8px 24px hsl(var(--foreground)/0.12)',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Box
            sx={{
              width: 34,
              height: 34,
              borderRadius: 1.5,
              bgcolor: `color-mix(in srgb, ${facility.color} 9.41%, transparent)`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', lineHeight: 1.2 }}>
              {facility.name}
            </Typography>
            <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>
              {facility.code} • {facility.category}
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
          <DataSourceBadge
            source={facility.dataSource || 'DEMO'}
            lastUpdated={facility.lastUpdated}
            size="small"
          />
          <IconButton
            size="small"
            onClick={onClose}
            sx={{
              color: 'hsl(var(--muted-foreground))',
              p: 0.5,
              borderRadius: 1,
              '&:hover': { color: 'hsl(var(--foreground))', bgcolor: 'hsl(var(--foreground)/0.08)' },
            }}
            title="Close Information Card"
          >
            <Close sx={{ fontSize: 18 }} />
          </IconButton>
        </Box>
      </Box>

      <Typography variant="body2" sx={{ color: '#4A6B56', fontSize: '0.8rem', mb: 1.5, lineHeight: 1.4 }}>
        {facility.description}
      </Typography>

      <Box
        sx={{
          p: 1.2,
          borderRadius: 1.5,
          bgcolor: 'hsl(var(--background))',
          border: '1px solid hsl(var(--foreground)/0.06)',
          mb: 1.5,
        }}
      >
        <Typography
          variant="caption"
          sx={{
            color: 'hsl(var(--muted-foreground))',
            display: 'block',
            fontSize: '0.68rem',
            fontWeight: 700,
            textTransform: 'uppercase',
          }}
        >
          Area / Dimension Specification
        </Typography>
        <Typography variant="body2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', fontSize: '0.82rem' }}>
          {facility.area}
        </Typography>
      </Box>

      <Button
        fullWidth
        size="small"
        variant="contained"
        endIcon={<ArrowForward fontSize="small" />}
        onClick={onInspect}
        sx={{
          bgcolor: 'hsl(var(--primary))',
          color: 'hsl(var(--primary-foreground)) !important',
          borderRadius: 1.5,
          textTransform: 'none',
          fontWeight: 700,
          fontSize: '0.8rem',
          py: 0.8,
          boxShadow: 'none',
          '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' },
        }}
      >
        Inspect Facility Details
      </Button>
    </Paper>
  );
}
