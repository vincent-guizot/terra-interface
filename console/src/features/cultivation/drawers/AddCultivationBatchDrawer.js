import React, { useState, useEffect } from 'react';
import {
  Drawer,
  Box,
  Typography,
  IconButton,
  TextField,
  Button,
  MenuItem,
  Grid,
  Divider,
  Alert,
} from '@mui/material';
import { Close, Spa, CheckCircle } from '@mui/icons-material';
import { useQuery } from '@tanstack/react-query';
import { ApiClient } from '../../../services/apiClient.js';

export default function AddCultivationBatchDrawer({ open, onClose, onBatchCreated }) {
  const options = useQuery({
    queryKey: ['production-options'], queryFn: () => ApiClient.get('/universal-batches/form-options'), enabled: open
  });
  const zones = options.data?.zones ?? [];
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Form State
  const [batchName, setBatchName] = useState('');
  const [batchCode, setBatchCode] = useState('');
  const [zoneId, setZoneId] = useState('');
  const [initialQuantity, setInitialQuantity] = useState(120);
  const [unit, setUnit] = useState('heads');
  const [growingMedium, setGrowingMedium] = useState('NFT_SOLUTION');
  const [ecTarget, setEcTarget] = useState(1.6);
  const [phTarget, setPhTarget] = useState(6.2);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (open) {
      setBatchCode('BAT-CUL-' + crypto.randomUUID());
      setZoneId('');
      setError(null);
    }
  }, [open]);

  const selectedZoneId = zoneId || zones[0]?.id || '';
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!batchName.trim()) {
      setError('Please provide a descriptive batch name.');
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        batchCode,
        name: batchName,
        domain: 'CULTIVATION',
        zoneId: selectedZoneId,
        cultivationDetail: {
          growingMedium,
          ecTarget: ecTarget === '' ? undefined : Number(ecTarget),
          phTarget: phTarget === '' ? undefined : Number(phTarget)
        },
        initialQuantity: Number(initialQuantity),
        measurementUnit: unit,
        startDate: new Date(startDate).toISOString(),
        notes: notes || undefined,
      };

      if (onBatchCreated) {
        await onBatchCreated(payload);
      }
      setBatchName('');
      setNotes('');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to start batch');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: { xs: '100%', sm: 480 }, p: 3, bgcolor: 'hsl(var(--background))' } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ bgcolor: 'hsl(var(--primary)/0.1)', p: 1, borderRadius: 2, display: 'flex' }}>
            <Spa sx={{ color: 'hsl(var(--primary))' }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
              Start Cultivation Batch
            </Typography>
            <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
              Universal Living Batch Engine • Vincent's Farm
            </Typography>
          </Box>
        </Box>
        <IconButton onClick={onClose} size="small">
          <Close />
        </IconButton>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {(error || options.error) && (
        <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
          {error || options.error?.message}
        </Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <TextField
          label="Batch Code"
          value={batchCode}
          disabled
          size="small"
          fullWidth
          helperText="Unique canonical batch reference identifier"
        />

        <TextField
          label="Batch Title / Cohort Name"
          value={batchName}
          onChange={(e) => setBatchName(e.target.value)}
          placeholder="e.g. Greenhouse Bok Choy NFT Channel Alpha"
          required
          size="small"
          fullWidth
        />

        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              select
              label="Spatial Zone"
              value={selectedZoneId}
              onChange={(e) => setZoneId(e.target.value)}
              size="small"
              fullWidth
            >
              {zones.map((z) => (
                <MenuItem key={z.id} value={z.id}>
                  {z.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={6}>
            <TextField
              select
              label="Growing Medium"
              value={growingMedium}
              onChange={(e) => setGrowingMedium(e.target.value)}
              size="small"
              fullWidth
            >
              <MenuItem value="NFT_SOLUTION">NFT Hydroponic</MenuItem>
              <MenuItem value="LIVING_SOIL">Permaculture Living Soil</MenuItem>
              <MenuItem value="SAWDUST_BAGLOG">Sawdust Baglog (Fungi)</MenuItem>
              <MenuItem value="DWC">Deep Water Culture</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              label="Initial Quantity"
              type="number"
              value={initialQuantity}
              onChange={(e) => setInitialQuantity(e.target.value)}
              required
              size="small"
              fullWidth
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              select
              label="Measurement Unit"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
              size="small"
              fullWidth
            >
              <MenuItem value="heads">heads</MenuItem>
              <MenuItem value="kg">kg</MenuItem>
              <MenuItem value="trays">trays</MenuItem>
              <MenuItem value="pcs">pcs</MenuItem>
            </TextField>
          </Grid>
        </Grid>

        <Grid container spacing={2}>
          <Grid item xs={6}>
            <TextField
              label="Target EC (mS/cm)"
              type="number"
              inputProps={{ step: '0.1' }}
              value={ecTarget}
              onChange={(e) => setEcTarget(e.target.value)}
              size="small"
              fullWidth
            />
          </Grid>
          <Grid item xs={6}>
            <TextField
              label="Target pH"
              type="number"
              inputProps={{ step: '0.1' }}
              value={phTarget}
              onChange={(e) => setPhTarget(e.target.value)}
              size="small"
              fullWidth
            />
          </Grid>
        </Grid>

        <TextField
          label="Start / Planting Date"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
          size="small"
          fullWidth
          InputLabelProps={{ shrink: true }}
        />

        <TextField
          label="Operational Notes"
          multiline
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Substrate preparation, organic inoculant notes..."
          size="small"
          fullWidth
        />

        <Box sx={{ mt: 2, display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
          <Button onClick={onClose} variant="outlined" sx={{ borderRadius: 2, textTransform: 'none' }}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting || !selectedZoneId}
            startIcon={<CheckCircle />}
            sx={{
              bgcolor: 'hsl(var(--primary))',
              '&:hover': { bgcolor: 'hsl(var(--foreground))' },
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            {submitting ? 'Initializing...' : 'Start Active Batch'}
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}
