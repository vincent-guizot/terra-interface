import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Grid,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination
} from '@mui/material';

export default function LivestockTab({
  livestock,
  searchQuery = '',
  handleOpenDetail
}) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const filteredBatches = (livestock.batches || []).filter((b) =>
    (b.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.code || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.breed || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (b.species || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <Grid container spacing={3}>
      <Grid item xs={12}>
        <Paper
          elevation={0}
          sx={{
            p: 2.5,
            borderRadius: 1.5,
            bgcolor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--foreground)/0.1)',
            boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            mb: 3,
          }}
        >
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                Homestock Flocks & Herds (Chickens, Goats & Sheep)
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                Ayam KUB, Cornish Cross, Joper, Kambing Boer, and Domba Garut tracking
              </Typography>
            </Box>
            <Chip
              label="Zero Mortality"
              size="small"
              sx={{ bgcolor: 'hsl(var(--primary)/0.14)', color: 'hsl(var(--foreground))', fontWeight: 800, borderRadius: 1.5 }}
            />
          </Box>

          <Grid container spacing={2}>
            {livestock.animals.map((ani) => (
              <Grid item xs={12} sm={6} md={2.4} key={ani.id}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 1.5,
                    bgcolor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--foreground)/0.08)',
                  }}
                >
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Chip
                      label={ani.species}
                      size="small"
                      sx={{ bgcolor: 'hsl(var(--foreground)/0.08)', color: 'hsl(var(--foreground))', fontWeight: 800, fontSize: '0.68rem', borderRadius: 1 }}
                    />
                    <Typography variant="caption" sx={{ fontWeight: 800, color: 'hsl(var(--primary))' }}>
                      {ani.health}
                    </Typography>
                  </Box>
                  <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))', mb: 0.5, lineHeight: 1.2 }}>
                    {ani.breed}
                  </Typography>
                  <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))', display: 'block', mb: 1 }}>
                    {ani.type}
                  </Typography>
                  <Box sx={{ pt: 1, borderTop: '1px solid hsl(var(--foreground)/0.06)' }}>
                    <Typography variant="caption" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                      Pop: {ani.population} head
                    </Typography>
                    {ani.eggDaily > 0 && (
                      <Typography variant="caption" sx={{ color: '#D97706', display: 'block', fontWeight: 700 }}>
                        Yield: {ani.eggDaily} eggs/day
                      </Typography>
                    )}
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Paper>
      </Grid>

      {/* Livestock Batches Table */}
      <Grid item xs={12}>
        <Paper
          elevation={0}
          sx={{
            borderRadius: 1.5,
            bgcolor: 'hsl(var(--card))',
            border: '1px solid hsl(var(--foreground)/0.1)',
            boxShadow: '0 2px 8px hsl(var(--foreground)/0.03)',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ p: 2.5, borderBottom: '1px solid hsl(var(--foreground)/0.08)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
              Livestock Production Batches
            </Typography>
            <Chip
              label={`${filteredBatches.length} Batches`}
              size="small"
              sx={{ bgcolor: 'hsl(var(--primary)/0.14)', color: 'hsl(var(--foreground))', fontWeight: 800, borderRadius: 1.5 }}
            />
          </Box>
          <Table>
            <TableHead sx={{ bgcolor: 'hsl(var(--background))' }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>CODE</TableCell>
                <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>BATCH NAME / BREED</TableCell>
                <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>COUNT</TableCell>
                <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>FEEDING RATIO</TableCell>
                <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>STATUS</TableCell>
                <TableCell align="right" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>ACTIONS</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredBatches.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((b) => (
                <TableRow key={b.id} hover>
                  <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>{b.code}</TableCell>
                  <TableCell>
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                      {b.name}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
                      {b.breed} • {b.species}
                    </Typography>
                  </TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>{b.currentCount} birds</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', color: 'hsl(var(--muted-foreground))' }}>{b.feedingRatio}</TableCell>
                  <TableCell>
                    <Chip
                      label={b.status}
                      size="small"
                      sx={{ bgcolor: 'hsl(var(--primary)/0.14)', color: 'hsl(var(--foreground))', fontWeight: 800, borderRadius: 1.5 }}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleOpenDetail(b)}
                      sx={{ borderRadius: 1.5, textTransform: 'none', borderColor: 'hsl(var(--foreground)/0.3)', color: 'hsl(var(--foreground))' }}
                    >
                      Inspect
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
              {filteredBatches.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'hsl(var(--muted-foreground))' }}>
                    No livestock batches found matching your search.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
          <TablePagination
            component="div"
            count={filteredBatches.length}
            page={page}
            onPageChange={(e, newPage) => setPage(newPage)}
            rowsPerPage={rowsPerPage}
            onRowsPerPageChange={(e) => {
              setRowsPerPage(parseInt(e.target.value, 10));
              setPage(0);
            }}
            rowsPerPageOptions={[5, 10, 25]}
          />
        </Paper>
      </Grid>
    </Grid>
  );
}
