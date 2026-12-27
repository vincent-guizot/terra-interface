import React from 'react';
import {
  Typography,
  Button,
  Grid,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  MenuItem,
  Alert,
} from '@mui/material';

export default function CreateBatchModal({
  open,
  onClose,
  onSubmit,
  batchForm,
  setBatchForm,
  batchFormError,
  batchOptions,
  persistedBatchTab,
  measurementUnits,
  savingBatch,
}) {
  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{ sx: { borderRadius: 1.5, p: 1.5, bgcolor: 'hsl(var(--card))' } }}
    >
      <DialogTitle>
        <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
          Register New Universal Batch
        </Typography>
        <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
          Lifecycle: Draft &rarr; Planned &rarr; Active &rarr; On Hold &rarr; Completed
        </Typography>
      </DialogTitle>
      <form onSubmit={onSubmit}>
        <DialogContent>
          {(batchFormError || batchOptions.error) && (
            <Alert severity="error">{batchFormError || batchOptions.error.message}</Alert>
          )}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                label="Batch Name"
                placeholder="e.g. Winter Romanesco Hydroponic NFT, Joper Broiler Cycle 5"
                value={batchForm.name}
                onChange={(e) => setBatchForm({ ...batchForm, name: e.target.value })}
                size="small"
                sx={{ '& fieldset': { borderRadius: 1.5 } }}
              />
            </Grid>
            {!persistedBatchTab && (
              <>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Production Domain"
                    value={batchForm.domain}
                    onChange={(e) => setBatchForm({ ...batchForm, domain: e.target.value })}
                    size="small"
                    sx={{ '& fieldset': { borderRadius: 1.5 } }}
                  >
                    <MenuItem value="Cultivation">Cultivation</MenuItem>
                    <MenuItem value="Livestock">Livestock</MenuItem>
                    <MenuItem value="Aquaculture">Aquaculture</MenuItem>
                    <MenuItem value="Circular">Circular</MenuItem>
                  </TextField>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    select
                    label="Lifecycle Status"
                    value={batchForm.status}
                    onChange={(e) => setBatchForm({ ...batchForm, status: e.target.value })}
                    size="small"
                    sx={{ '& fieldset': { borderRadius: 1.5 } }}
                  >
                    <MenuItem value="Draft">Draft</MenuItem>
                    <MenuItem value="Planned">Planned</MenuItem>
                    <MenuItem value="Active">Active</MenuItem>
                    <MenuItem value="On Hold">On Hold</MenuItem>
                    <MenuItem value="Completed">Completed</MenuItem>
                  </TextField>
                </Grid>
              </>
            )}
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="number"
                label="Initial Quantity"
                value={batchForm.initialQuantity}
                onChange={(e) => setBatchForm({ ...batchForm, initialQuantity: e.target.value })}
                size="small"
                sx={{ '& fieldset': { borderRadius: 1.5 } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                select
                label="Measurement Unit"
                value={batchForm.unit}
                onChange={(e) => setBatchForm({ ...batchForm, unit: e.target.value })}
                size="small"
                sx={{ '& fieldset': { borderRadius: 1.5 } }}
              >
                {measurementUnits.map((u) => (
                  <MenuItem key={u} value={u}>
                    {u}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                required
                type="date"
                label="Start Date"
                InputLabelProps={{ shrink: true }}
                value={batchForm.startDate}
                onChange={(e) => setBatchForm({ ...batchForm, startDate: e.target.value })}
                size="small"
                sx={{ '& fieldset': { borderRadius: 1.5 } }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                type="date"
                label="Expected End Date"
                InputLabelProps={{ shrink: true }}
                value={batchForm.expectedEndDate}
                onChange={(e) => setBatchForm({ ...batchForm, expectedEndDate: e.target.value })}
                size="small"
                sx={{ '& fieldset': { borderRadius: 1.5 } }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                required
                select
                label="Homestead Zone / Location"
                value={batchForm.zone}
                onChange={(e) => setBatchForm({ ...batchForm, zone: e.target.value })}
                size="small"
                sx={{ '& fieldset': { borderRadius: 1.5 } }}
              >
                {persistedBatchTab ? (
                  (batchOptions.data?.zones ?? []).map((zone) => (
                    <MenuItem key={zone.id} value={zone.id}>
                      {zone.name}
                    </MenuItem>
                  ))
                ) : (
                  <>
                    <MenuItem value="Zone 1: Micro-Greenhouse">Zone 1: Micro-Greenhouse</MenuItem>
                    <MenuItem value="Zone 2: Aquaponics">Zone 2: Aquaponics &amp; Tilapia Pond</MenuItem>
                    <MenuItem value="Zone 3: Poultry Hub">Zone 3: Poultry &amp; BSF Hub</MenuItem>
                    <MenuItem value="Zone 4: Permaculture Beds">Zone 4: Permaculture Beds</MenuItem>
                    <MenuItem value="Zone 5: Solar Array">Zone 5: Solar Array &amp; Battery</MenuItem>
                    <MenuItem value="Zone 6: Water Catchment">Zone 6: Water Catchment</MenuItem>
                  </>
                )}
              </TextField>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                multiline
                rows={2}
                label="Operational Instructions / Notes"
                placeholder="Feed type, seed provenance, nursery chamber..."
                value={batchForm.notes}
                onChange={(e) => setBatchForm({ ...batchForm, notes: e.target.value })}
                size="small"
                sx={{ '& fieldset': { borderRadius: 1.5 } }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2.5 }}>
          <Button onClick={onClose} sx={{ color: 'hsl(var(--muted-foreground))', textTransform: 'none', fontWeight: 600 }}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={savingBatch || (persistedBatchTab && !batchForm.zone)}
            variant="contained"
            sx={{
              bgcolor: 'hsl(var(--primary))',
              color: 'hsl(var(--primary-foreground)) !important',
              borderRadius: 1.5,
              px: 3,
              textTransform: 'none',
              fontWeight: 700,
              boxShadow: '0 2px 8px hsl(var(--primary)/0.2)',
              '&:hover': {
                bgcolor: 'hsl(var(--foreground))',
                color: 'hsl(var(--primary-foreground)) !important',
              },
            }}
          >
            Create Universal Batch
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
