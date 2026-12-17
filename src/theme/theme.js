import { createTheme, alpha } from "@mui/material/styles"

/** Identidad visual solid — sin degradés */
export const brand = {
  forest: "#0A2F28",
  forestMid: "#134E43",
  mist: "#EEF2F0",
  paper: "#FFFFFF",
  ink: "#0C1A16",
  muted: "#5B6B66",
  line: "#D5DED9",
  accent: "#E85D04",
  accentSoft: "#FFF1E8",
  ok: "#15803D",
  warn: "#B45309",
  danger: "#B91C1C",
}

const theme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: brand.forest,
      light: brand.forestMid,
      dark: "#061F1A",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: brand.accent,
      light: "#FB923C",
      dark: "#C2410C",
      contrastText: "#FFFFFF",
    },
    background: {
      default: brand.mist,
      paper: brand.paper,
    },
    text: {
      primary: brand.ink,
      secondary: brand.muted,
    },
    divider: brand.line,
    success: { main: brand.ok },
    warning: { main: brand.warn },
    error: { main: brand.danger },
    info: { main: brand.forestMid },
  },
  typography: {
    fontFamily: '"Manrope", "Segoe UI", sans-serif',
    h1: { fontFamily: '"Syne", "Manrope", sans-serif', fontWeight: 700 },
    h2: { fontFamily: '"Syne", "Manrope", sans-serif', fontWeight: 700 },
    h3: { fontFamily: '"Syne", "Manrope", sans-serif', fontWeight: 700 },
    h4: { fontFamily: '"Syne", "Manrope", sans-serif', fontWeight: 700 },
    h5: { fontFamily: '"Syne", "Manrope", sans-serif', fontWeight: 700 },
    h6: { fontFamily: '"Syne", "Manrope", sans-serif', fontWeight: 700 },
    subtitle1: { fontWeight: 600 },
    button: {
      textTransform: "none",
      fontWeight: 700,
      letterSpacing: "0.01em",
    },
  },
  shape: {
    borderRadius: 8,
  },
  shadows: [
    "none",
    "0 1px 2px rgba(12, 26, 22, 0.06)",
    "0 2px 8px rgba(12, 26, 22, 0.08)",
    "0 4px 14px rgba(12, 26, 22, 0.10)",
    "0 8px 24px rgba(12, 26, 22, 0.12)",
    ...Array(20).fill("0 8px 24px rgba(12, 26, 22, 0.12)"),
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: brand.mist,
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          minHeight: 48,
          px: 2.5,
        },
        containedPrimary: {
          backgroundColor: brand.forest,
          "&:hover": { backgroundColor: brand.forestMid },
        },
        containedSecondary: {
          backgroundColor: brand.accent,
          "&:hover": { backgroundColor: "#C2410C" },
        },
        outlined: {
          borderColor: brand.line,
          color: brand.ink,
          "&:hover": {
            borderColor: brand.forest,
            backgroundColor: alpha(brand.forest, 0.04),
          },
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          borderRadius: 8,
          border: `1px solid ${brand.line}`,
          backgroundImage: "none",
          boxShadow: "0 1px 2px rgba(12, 26, 22, 0.04)",
        },
      },
    },
    MuiPaper: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundImage: "none",
        },
        outlined: {
          borderColor: brand.line,
        },
      },
    },
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
        color: "inherit",
      },
      styleOverrides: {
        root: {
          backgroundColor: brand.paper,
          color: brand.ink,
          borderBottom: `1px solid ${brand.line}`,
        },
      },
    },
    MuiBottomNavigation: {
      styleOverrides: {
        root: {
          backgroundColor: brand.paper,
          borderTop: `1px solid ${brand.line}`,
        },
      },
    },
    MuiBottomNavigationAction: {
      styleOverrides: {
        root: {
          color: brand.muted,
          "&.Mui-selected": {
            color: brand.forest,
          },
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: "outlined",
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          backgroundColor: brand.paper,
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: brand.line,
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: brand.forestMid,
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: brand.forest,
            borderWidth: 2,
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 6,
          fontWeight: 600,
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 10,
          border: `1px solid ${brand.line}`,
        },
      },
    },
    MuiFab: {
      styleOverrides: {
        root: {
          boxShadow: "0 4px 14px rgba(12, 26, 22, 0.18)",
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          borderRadius: 999,
          backgroundColor: alpha(brand.forest, 0.12),
        },
        bar: {
          borderRadius: 999,
          backgroundColor: brand.forest,
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 8,
        },
      },
    },
  },
})

export default theme
