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
import { useQuery } from '@tanstack/react-query';
import { ApiClient } from '../../../services/apiClient.js';
import { Close, Grass, CheckCircle } from '@mui/icons-material';

export default function RecordCultivationHarvestDrawer({ open, onClose, batch, onHarvestLogged }) {
  const [quantity, setQuantity] = useState(12.5);
  const options = useQuery({
    queryKey: ['production-options'], queryFn: () => ApiClient.get('/universal-batches/form-options'), enabled: open
  });
  const items = (options.data?.items ?? []).filter(item => item.homesteadId === batch?.homesteadId);
  const [itemId, setItemId] = useState('');
  const [requestId, setRequestId] = useState(() => crypto.randomUUID());
  const selectedItem = items.find(item => item.id === itemId);
  const [qualityGrade, setQualityGrade] = useState('Grade A');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (open) {
      setItemId('');
      setError(null);
    }
  }, [open, batch?.id]);

  if (!batch) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem) return;
    if (!Number.isFinite(Number(quantity)) || Number(quantity) <= 0) {
      setError('Harvest quantity must be greater than zero.');
      return;
    }
    setError(null);
    setSubmitting(true);

    try {
      const payload = {
        itemId: selectedItem.id,
        requestId,
        quantity: Number(quantity),
        measurementUnit: selectedItem.unit,
        qualityGrade,
        destination: selectedItem.location.name,
        notes: notes || undefined,
      };

      if (onHarvestLogged) {
        await onHarvestLogged(batch.id, payload);
      }
      setRequestId(crypto.randomUUID());
      setNotes('');
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to record harvest output');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Drawer anchor="right" open={open} onClose={onClose} PaperProps={{ sx: { width: { xs: '100%', sm: 460 }, p: 3, bgcolor: 'hsl(var(--background))' } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ bgcolor: 'hsl(var(--primary)/0.1)', p: 1, borderRadius: 2, display: 'flex' }}>
            <Grass sx={{ color: 'hsl(var(--primary))' }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
              Log Harvest Output
            </Typography>
            <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
              {batch.code || batch.batchCode} • {batch.name}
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

      {options.isSuccess && items.length === 0 && (
        <Alert severity="info">Add an inventory item for this farm before recording a harvest.</Alert>
      )}

      <Box component="form" onSubmit={handleSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
        <Grid container spacing={2}>
          <Grid item xs={7}>
            <TextField
              label="Harvested Weight / Count"
              type="number"
              inputProps={{ step: 'any' }}
              value={quantity}
              onChange={(e) => setQuantity(e.target.value)}
              required
              size="small"
              fullWidth
            />
          </Grid>
        </Grid>

        <TextField
          select
          label="Quality Grade"
          value={qualityGrade}
          onChange={(e) => setQualityGrade(e.target.value)}
          size="small"
          fullWidth
        >
          <MenuItem value="Grade A">Grade A (Prime Fresh)</MenuItem>
          <MenuItem value="Grade B">Grade B (Processing / Preserving)</MenuItem>
          <MenuItem value="Biomass">Biomass (BSF Feed / Compost)</MenuItem>
        </TextField>

        <TextField
          select
          label="Inventory item / storage"
          value={itemId}
          onChange={e => setItemId(e.target.value)}
          size="small"
          fullWidth
          required
        >
          {items.map(item => <MenuItem key={item.id} value={item.id}>
            {item.name} ({item.sku}, {item.unit}) · {item.location.name}
          </MenuItem>)}
        </TextField>

        <TextField
          label="Harvest Notes"
          multiline
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Crop crispness, Brix reading, or cut channel number..."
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
            disabled={submitting || !selectedItem}
            startIcon={<CheckCircle />}
            sx={{
              bgcolor: 'hsl(var(--primary))',
              '&:hover': { bgcolor: 'hsl(var(--foreground))' },
              borderRadius: 2,
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            {submitting ? 'Recording...' : 'Commit Harvest Record'}
          </Button>
        </Box>
      </Box>
    </Drawer>
  );
}
