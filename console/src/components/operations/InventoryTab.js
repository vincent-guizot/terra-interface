import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Chip,
  Button,
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableCell,
  TablePagination
} from '@mui/material';
import {
  Add,
  History
} from '@mui/icons-material';

export default function InventoryTab({
  inventory,
  searchQuery,
  setActiveInventoryItem,
  setStockMovementDrawerOpen,
  setLedgerHistoryDrawerOpen
}) {
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(5);

  const filteredItems = inventory.items.filter(
    (i) =>
      (i.name || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      (i.code || i.sku || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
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
      <Box
        sx={{
          p: 2.5,
          borderBottom: '1px solid hsl(var(--foreground)/0.08)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 1.5,
        }}
      >
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
            Homestead Inventory & Storage Stock
          </Typography>
          <Typography variant="caption" sx={{ color: 'hsl(var(--muted-foreground))' }}>
            Double-entry transaction ledger, safety reorder thresholds, and physical storage bins
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Chip
            label="4 Storage Locations"
            size="small"
            sx={{ bgcolor: 'hsl(var(--foreground)/0.08)', color: 'hsl(var(--foreground))', fontWeight: 800, borderRadius: 1.5 }}
          />
          <Button
            size="small"
            variant="contained"
            startIcon={<Add />}
            onClick={() => {
              setActiveInventoryItem(null);
              setStockMovementDrawerOpen(true);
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
            + Record Movement
          </Button>
        </Box>
      </Box>
      <Table>
        <TableHead sx={{ bgcolor: 'hsl(var(--background))' }}>
          <TableRow>
            <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>SKU</TableCell>
            <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>ITEM NAME</TableCell>
            <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>CATEGORY</TableCell>
            <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>STORAGE LOCATION</TableCell>
            <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>IN STOCK</TableCell>
            <TableCell align="right" sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>ACTIONS</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {filteredItems.slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage).map((item) => (
            <TableRow key={item.id} hover>
              <TableCell sx={{ fontWeight: 800, color: 'hsl(var(--foreground))' }}>
                {item.code || item.sku}
              </TableCell>
              <TableCell sx={{ fontWeight: 700, color: 'hsl(var(--foreground))' }}>
                {item.name}
              </TableCell>
              <TableCell>
                <Chip label={item.category} size="small" sx={{ height: 20, fontSize: '0.68rem', fontWeight: 700, borderRadius: 1 }} />
              </TableCell>
              <TableCell sx={{ color: 'hsl(var(--muted-foreground))', fontSize: '0.82rem' }}>
                {item.location || item.locationName}
              </TableCell>
              <TableCell>
                <Typography
                  variant="subtitle2"
                  sx={{
                    fontWeight: 800,
                    color: item.inStock <= item.minThreshold ? '#EF4444' : 'hsl(var(--primary))',
                  }}
                >
                  {item.inStock} {item.unit}
                </Typography>
              </TableCell>
              <TableCell align="right">
                <Box sx={{ display: 'inline-flex', gap: 1 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={<History />}
                    onClick={() => {
                      setActiveInventoryItem(item);
                      setLedgerHistoryDrawerOpen(true);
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
                    Audit Ledger
                  </Button>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      setActiveInventoryItem(item);
                      setStockMovementDrawerOpen(true);
                    }}
                    sx={{
                      borderRadius: 1.5,
                      textTransform: 'none',
                      color: 'hsl(var(--primary))',
                      borderColor: 'hsl(var(--primary)/0.5)',
                      fontSize: '0.75rem',
                      fontWeight: 700,
                    }}
                  >
                    + Movement
                  </Button>
                </Box>
              </TableCell>
            </TableRow>
          ))}
          {filteredItems.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} align="center" sx={{ py: 3, color: 'hsl(var(--muted-foreground))' }}>
                No inventory items found matching your query.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <TablePagination
        component="div"
        count={filteredItems.length}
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
  );
}
