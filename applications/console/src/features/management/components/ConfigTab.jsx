import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { ApiClient } from '../../../services/apiClient.js';
import {
  Alert,
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Grid,
  TextField,
  MenuItem
} from '@mui/material';
import {
  Spa
} from '@mui/icons-material';

export default function ConfigTab({
  config,
  newTypeForm,
  setNewTypeForm,
  handleAddCustomType
}) {
  const catalog = useQuery({
    queryKey: ['management-catalog'],
    queryFn: async () => {
      const [products, units] = await Promise.all([ApiClient.get('/catalog/products'), ApiClient.get('/catalog/units')]);
      return { products, units };
    }
  });
  const [conversion, setConversion] = useState({ quantity: '2', sourceUnit: 'kg', targetUnit: 'g', density: '' });
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [converting, setConverting] = useState(false);
  async function convert(event) {
    event.preventDefault();
    setConverting(true);
    setError('');
    setResult(null);
    try {
      const { quantity, sourceUnit, targetUnit, density } = conversion;
      setResult(await ApiClient.post('/catalog/units/convert', {
        quantity: Number(quantity), sourceUnit, targetUnit,
        ...(density !== '' && { densityKgPerL: Number(density) })
      }));
    } catch (cause) {
      setError(cause.message);
    } finally {
      setConverting(false);
    }
  }
  const changeConversion = field => event => {
    setConversion(previous => ({ ...previous, [field]: event.target.value }));
    setResult(null);
    setError('');
  };

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Paper elevation={0} sx={{ p: 3, border: '1px solid hsl(var(--foreground)/0.1)' }}>
          <Typography variant="h6">Product Catalog</Typography>
          {catalog.isPending && <Typography role="status">Loading catalog…</Typography>}
          {catalog.error && <Alert severity="error">{catalog.error.message}</Alert>}
          <Box component="ul" sx={{ pl: 3 }}>
            {catalog.data?.products.map(product => (
              <li key={product.id}>
                {product.name} · {product.sku} · {product.defaultUnit?.symbol ?? product.defaultUnit ?? '—'}
              </li>
            ))}
          </Box>
          <Typography variant="subtitle1">Catalog Measurement Units</Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', my: 2 }}>
            {catalog.data?.units.map(unit => <Chip key={unit.symbol} label={unit.symbol} />)}
          </Box>
          <Typography variant="subtitle1">Unit Conversion</Typography>
          <Box component="form" onSubmit={convert} sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', my: 1 }}>
            <TextField label="Conversion quantity" type="number" required inputProps={{ min: 0, step: 'any' }}
              value={conversion.quantity} onChange={changeConversion('quantity')} size="small" disabled={converting} />
            <TextField label="Source unit" required value={conversion.sourceUnit}
              onChange={changeConversion('sourceUnit')} size="small" disabled={converting} />
            <TextField label="Target unit" required value={conversion.targetUnit}
              onChange={changeConversion('targetUnit')} size="small" disabled={converting} />
            <TextField label="Density (kg/L)" type="number" inputProps={{ step: 'any' }} value={conversion.density}
              onChange={changeConversion('density')} size="small" disabled={converting} />
            <Button type="submit" variant="contained" disabled={converting}>Convert</Button>
          </Box>
          {error && <Alert severity="error">{error}</Alert>}
          {result && <Typography role="status">{result.convertedQuantity} {result.targetUnit}</Typography>}
        </Paper>
      </Grid>
      <Grid item xs={12} lg={7}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 1.5, bgcolor: 'hsl(var(--card))', border: '1px solid hsl(var(--foreground)/0.1)', boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)' }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                Configurable Production Types & Taxonomy
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                Users define their own production domains, product names, and measurement units.
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5, mb: 3 }}>
            {config.types.map((t) => (
              <Box
                key={t.id}
                sx={{
                  p: 1.8,
                  borderRadius: 1.5,
                  bgcolor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--foreground)/0.06)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                  <Spa sx={{ color: 'hsl(var(--primary))', fontSize: 20 }} />
                  <Box>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                      {t.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                      Domain: {t.domain}
                    </Typography>
                  </Box>
                </Box>
                <Chip
                  label={`Unit: ${t.defaultUnit}`}
                  size="small"
                  sx={{ fontWeight: 700, bgcolor: 'hsl(var(--foreground)/0.08)', color: 'hsl(var(--foreground))', borderRadius: 1 }}
                />
              </Box>
            ))}
          </Box>

          {/* Add New Custom Type Form */}
          <Box
            component="form"
            onSubmit={handleAddCustomType}
            sx={{ p: 2, borderRadius: 1.5, bgcolor: 'hsl(var(--secondary))', border: '1px dashed hsl(var(--primary))' }}
          >
            <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 1.5 }}>
              + Add Custom Production Type
            </Typography>
            <Grid container spacing={1.5}>
              <Grid item xs={12} sm={5}>
                <TextField
                  fullWidth
                  required
                  placeholder="e.g. Heirloom Duck Eggs, Microalgae"
                  value={newTypeForm.name}
                  onChange={(e) => setNewTypeForm({ ...newTypeForm, name: e.target.value })}
                  size="small"
                  sx={{ '& fieldset': { borderRadius: 1.5 } }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  select
                  value={newTypeForm.domain}
                  onChange={(e) => setNewTypeForm({ ...newTypeForm, domain: e.target.value })}
                  size="small"
                  sx={{ '& fieldset': { borderRadius: 1.5 } }}
                >
                  <MenuItem value="Cultivation">Cultivation</MenuItem>
                  <MenuItem value="Livestock">Livestock</MenuItem>
                  <MenuItem value="Aquaculture">Aquaculture</MenuItem>
                  <MenuItem value="Circular">Circular</MenuItem>
                </TextField>
              </Grid>
              <Grid item xs={12} sm={3}>
                <Button
                  fullWidth
                  type="submit"
                  variant="contained"
                  sx={{
                    bgcolor: 'hsl(var(--primary))',
                    color: 'hsl(var(--primary-foreground)) !important',
                    borderRadius: 1.5,
                    height: 40,
                    fontWeight: 700,
                    textTransform: 'none',
                    boxShadow: '0 2px 8px hsl(var(--primary)/0.2)',
                    '&:hover': { bgcolor: 'hsl(var(--foreground))', color: 'hsl(var(--primary-foreground)) !important' },
                  }}
                >
                  Add Type
                </Button>
              </Grid>
            </Grid>
          </Box>
        </Paper>
      </Grid>

      <Grid item xs={12} lg={5}>
        <Paper elevation={0} sx={{ p: 3, borderRadius: 1.5, bgcolor: 'hsl(var(--card))', border: '1px solid hsl(var(--foreground)/0.1)', boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)' }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 1 }}>
            Measurement Units & Custom Fields
          </Typography>
          <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block', mb: 2 }}>
            Configurable units available across all modules
          </Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 3 }}>
            {config.measurementUnits.map((u) => (
              <Chip
                key={u}
                label={u}
                sx={{ fontWeight: 700, bgcolor: 'hsl(var(--background))', border: '1px solid hsl(var(--foreground)/0.1)', borderRadius: 1 }}
              />
            ))}
          </Box>

          <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 1 }}>
            Dynamic Custom Fields Schema
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            {config.customFields.map((cf) => (
              <Box
                key={cf.id}
                sx={{
                  p: 1.2,
                  borderRadius: 1.5,
                  bgcolor: 'hsl(var(--background))',
                  border: '1px solid hsl(var(--foreground)/0.06)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                  {cf.name}
                </Typography>
                <Chip label={cf.appliesTo.join(', ')} size="small" sx={{ height: 18, fontSize: '0.65rem', borderRadius: 1 }} />
              </Box>
            ))}
          </Box>
        </Paper>
      </Grid>
    </Grid>
  );
}
