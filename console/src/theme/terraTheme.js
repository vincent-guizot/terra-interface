import { createTheme } from '@mui/material/styles';

export const terraTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#306D29',      // Leaf Green
      light: '#306D29',
      dark: '#0D530E',
      contrastText: '#FBF5DD',
    },
    secondary: {
      main: '#E7E1B1',    // Sand
      light: '#FBF5DD',
      dark: '#E7E1B1',
      contrastText: '#0D530E',
    },
    success: {
      main: '#306D29',    // Leaf Green
      light: '#306D29',
      dark: '#0D530E',
      contrastText: '#FBF5DD',
    },
    warning: {
      main: '#F59E0B',    // Solar Amber
      light: '#FBBF24',
      dark: '#D97706',
    },
    info: {
      main: '#0284C7',    // Aquaponics Sky Blue
      light: '#38BDF8',
      dark: '#0369A1',
    },
    background: {
      default: '#FFFFFF',
      paper: '#FFFFFF',
    },
    text: {
      primary: '#0D530E',
      secondary: '#306D29',
    },
    divider: 'rgba(13, 83, 14, 0.08)',
  },
  typography: {
    fontFamily: "'Manrope', -apple-system, BlinkMacSystemFont, sans-serif",
    h1: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#0D530E',
    },
    h2: {
      fontWeight: 700,
      letterSpacing: '-0.02em',
      color: '#0D530E',
    },
    h3: {
      fontWeight: 700,
      letterSpacing: '-0.015em',
      color: '#0D530E',
    },
    h4: {
      fontWeight: 700,
      letterSpacing: '-0.01em',
      color: '#0D530E',
    },
    h5: {
      fontWeight: 600,
      letterSpacing: '-0.01em',
      color: '#0D530E',
    },
    h6: {
      fontWeight: 600,
      color: '#0D530E',
    },
    subtitle1: {
      color: '#306D29',
      fontWeight: 500,
    },
    subtitle2: {
      color: '#306D29',
      fontWeight: 500,
    },
    body1: {
      color: '#0D530E',
      lineHeight: 1.6,
    },
    body2: {
      color: '#306D29',
      lineHeight: 1.5,
    },
    button: {
      textTransform: 'none',
      fontWeight: 600,
      letterSpacing: '0.01em',
    },
  },
  shape: {
    borderRadius: 8,
  },
  components: {
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: '#0D530E',
          color: '#FBF5DD',
        },
        arrow: {
          color: '#0D530E',
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 20px',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 14px rgba(13, 83, 14, 0.12)',
          },
        },
        containedPrimary: {
          background: '#306D29',
          color: '#FBF5DD',
          '&:hover': {
            background: '#0D530E',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          borderRadius: 8,
          border: '1px solid rgba(13, 83, 14, 0.1)',
          boxShadow: '0 4px 12px rgba(13, 83, 14, 0.05)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: '1px solid rgba(13, 83, 14, 0.1)',
          boxShadow: '0 4px 12px rgba(13, 83, 14, 0.05)',
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 6,
        },
      },
    },
  },
});
export default terraTheme;
