import React, { useEffect } from 'react';
import { Box, Button, Typography, IconButton } from '@mui/material';
import { Close } from '@mui/icons-material';
import TiaCharacterAvatar from './TiaCharacterAvatar.jsx';
import TiaChatDialog from './TiaChatDialog.jsx';
import { useTia } from '../hooks/useTia.js';

export default function TiaAssistant() {
  const {
    isOpen,
    openTia,
    mood,
    peekMessage,
    showPeek,
    dismissPeek,
  } = useTia();

  // Auto-hide initial peek after 12 seconds so it's not distracting
  useEffect(() => {
    const timer = setTimeout(() => {
      dismissPeek();
    }, 12000);
    return () => clearTimeout(timer);
  }, [dismissPeek]);

  return (
    <>
      {/* FLOATING DIALOG CARD (When Opened) */}
      <TiaChatDialog />

      {/* FLOATING TRIGGER BUTTON (When Closed or Minimized) */}
      {!isOpen && (
        <Box
          sx={{
            position: 'fixed',
            bottom: { xs: 18, sm: 24 },
            right: { xs: 18, sm: 24 },
            zIndex: 1200,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 1.5,
          }}
        >
          {/* Proactive Speech Bubble Peek */}
          {showPeek && peekMessage && (
            <Box
              sx={{
                maxWidth: 290,
                p: 1.5,
                borderRadius: 1.5,
                bgcolor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--primary)/0.18)',
                boxShadow: '0 8px 24px -4px hsl(var(--primary)/0.16)',
                position: 'relative',
                cursor: 'pointer',
                animation: 'bounceIn 0.3s ease-out',
                '&:after': {
                  content: '""',
                  position: 'absolute',
                  bottom: -6,
                  right: 24,
                  width: 12,
                  height: 12,
                  bgcolor: 'hsl(var(--card))',
                  borderRight: '1px solid hsl(var(--primary)/0.18)',
                  borderBottom: '1px solid hsl(var(--primary)/0.18)',
                  transform: 'rotate(45deg)',
                },
              }}
              onClick={() => openTia()}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 0.5 }}>
                <Typography variant="caption" sx={{ fontWeight: 800, color: 'hsl(var(--primary))', fontSize: '0.72rem' }}>
                  Tia AI • Insight
                </Typography>
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    dismissPeek();
                  }}
                  sx={{ p: 0.2, color: 'hsl(var(--muted-foreground))', '&:hover': { color: 'hsl(var(--primary))' } }}
                  title="Dismiss"
                >
                  <Close sx={{ fontSize: 13 }} />
                </IconButton>
              </Box>

              <Typography variant="body2" sx={{ fontSize: '0.78rem', color: 'hsl(var(--foreground))', lineHeight: 1.4 }}>
                {peekMessage}
              </Typography>

              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mt: 0.8,
                  fontWeight: 700,
                  color: 'hsl(var(--foreground))',
                  fontSize: '0.68rem',
                }}
              >
                Klik untuk chat dengan Tia →
              </Typography>
            </Box>
          )}

          {/* Main Floating Avatar Button */}
          <Button
            variant="contained"
            onClick={() => openTia()}
            sx={{
              borderRadius: 1.5,
              bgcolor: 'hsl(var(--primary))',
              color: 'hsl(var(--primary-foreground)) !important',
              p: 1,
              px: 1.8,
              minHeight: 48,
              boxShadow: '0 8px 24px hsl(var(--primary)/0.32)',
              border: '1.5px solid hsl(var(--primary)/0.35)',
              display: 'flex',
              alignItems: 'center',
              gap: 1.2,
              textTransform: 'none',
              transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                bgcolor: 'hsl(var(--foreground))',
                color: 'hsl(var(--primary-foreground)) !important',
                transform: 'translateY(-3px) scale(1.02)',
                boxShadow: '0 12px 28px hsl(var(--primary)/0.4)',
                borderColor: 'hsl(var(--primary))',
              },
            }}
          >
            <TiaCharacterAvatar size="sm" mood={mood} />
            <Box sx={{ textAlign: 'left' }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 800, color: 'hsl(var(--primary-foreground))', fontSize: '0.84rem', lineHeight: 1.2 }}>
                Tia AI
              </Typography>
              <Typography variant="caption" sx={{ color: 'hsl(var(--secondary))', fontSize: '0.68rem', display: 'block', fontWeight: 600 }}>
                Ask Terra AI
              </Typography>
            </Box>
          </Button>
        </Box>
      )}
    </>
  );
}
