import type { PaletteMode, ThemeOptions } from "@mui/material/styles";
import { alpha, createTheme } from "@mui/material/styles";

const baseTypography: ThemeOptions["typography"] = {
  fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
  h1: {
    fontSize: "2.5rem",
    fontWeight: 500,
  },
  h2: {
    fontSize: "2rem",
    fontWeight: 500,
  },
  h3: {
    fontSize: "1.75rem",
    fontWeight: 500,
  },
  button: {
    textTransform: "none",
    fontWeight: 500,
  },
};

const lightPalette = {
  mode: "light" as PaletteMode,
  primary: {
    main: "#1976d2",
    light: "#42a5f5",
    dark: "#1565c0",
    contrastText: "#ffffff",
  },
  secondary: {
    main: "#9c27b0",
    light: "#ba68c8",
    dark: "#7b1fa2",
    contrastText: "#ffffff",
  },
  background: {
    default: "#f5f7fb",
    paper: "#ffffff",
  },
  text: {
    primary: "#0f172a",
    secondary: "rgba(51, 65, 85, 0.8)",
  },
  divider: "rgba(15, 23, 42, 0.12)",
  error: {
    main: "#d32f2f",
  },
  warning: {
    main: "#ed6c02",
  },
  success: {
    main: "#2e7d32",
  },
  info: {
    main: "#0288d1",
  },
};

const darkPalette = {
  mode: "dark" as PaletteMode,
  primary: {
    main: "#00d4ff",
    light: "#5dfdff",
    dark: "#00a1cc",
    contrastText: "#e1e8f0",
  },
  secondary: {
    main: "#00ff88",
    light: "#5dffb3",
    dark: "#00cc66",
    contrastText: "#0a0e1a",
  },
  background: {
    default: "#0a0e1a",
    paper: "#111927",
  },
  text: {
    primary: "#e1e8f0",
    secondary: "rgba(161, 178, 195, 0.8)",
  },
  divider: "rgba(52, 71, 103, 0.4)",
  error: {
    main: "#ff1744",
  },
  warning: {
    main: "#ffa726",
  },
  success: {
    main: "#00e676",
  },
  info: {
    main: "#00bcd4",
  },
};

type ComponentsConfig = NonNullable<ThemeOptions["components"]>;

const components = (mode: PaletteMode): ComponentsConfig => ({
  MuiCssBaseline: {
    styleOverrides: {
      "*": {
        "&::-webkit-scrollbar": {
          width: "8px",
          height: "8px",
        },
        "&::-webkit-scrollbar-track": {
          backgroundColor: "transparent",
        },
        "&::-webkit-scrollbar-thumb": {
          backgroundColor: alpha(mode === "dark" ? "#00d4ff" : "#1976d2", 0.15),
          borderRadius: "4px",
          transition: "background-color 0.2s ease",
          "&:hover": {
            backgroundColor: alpha(mode === "dark" ? "#00d4ff" : "#1976d2", 0.3),
          },
        },
        "&::-webkit-scrollbar-corner": {
          backgroundColor: "transparent",
        },
        scrollbarWidth: "thin",
        scrollbarColor: `${alpha(mode === "dark" ? "#00d4ff" : "#1976d2", 0.2)} transparent`,
      },
      body: {
        backgroundColor: mode === "dark" ? "#0a0e1a" : "#f5f7fb",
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
        padding: "6px 12px",
      },
      containedPrimary: {
        color: mode === "dark" ? "#0d1117" : lightPalette.primary.contrastText,
        fontWeight: 600,
      },
    },
  },
  MuiToolbar: {
    styleOverrides: {
      root: {
        minHeight: 40,
        paddingLeft: 12,
        paddingRight: 12,
        "@media (min-width: 600px)": {
          minHeight: 40,
          paddingLeft: 12,
          paddingRight: 12,
        },
      },
    },
  },
  MuiTextField: {
    defaultProps: {
      variant: "outlined",
    },
    styleOverrides: {
      root: {
        "& .MuiOutlinedInput-root": {
          borderRadius: 8,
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
        borderRadius: 12,
        backgroundColor: mode === "dark" ? "#111927" : lightPalette.background.paper,
        boxShadow: mode === "dark" ? "0 4px 12px rgba(0, 212, 255, 0.05)" : "0 4px 12px rgba(15, 23, 42, 0.06)",
        border: `1px solid ${alpha(mode === "dark" ? "#00d4ff" : lightPalette.primary.main, mode === "dark" ? 0.08 : 0.1)}`,
      },
    },
    variants: [
      {
        props: { variant: "outlined" },
        style: {
          border: `1px solid ${alpha(mode === "dark" ? "#00d4ff" : lightPalette.primary.main, 0.15)}`,
        },
      },
    ],
  },
  MuiAppBar: {
    defaultProps: {
      elevation: 0,
      color: "primary",
    },
    styleOverrides: {
      root: {
        backgroundColor: mode === "dark" ? "#0d1117" : lightPalette.background.paper,
        borderBottom: `1px solid ${alpha(mode === "dark" ? "#00d4ff" : lightPalette.primary.main, 0.1)}`,
        boxShadow: mode === "dark" ? "0 1px 3px rgba(0, 0, 0, 0.5)" : "0 1px 2px rgba(15, 23, 42, 0.08)",
      },
    },
  },
  MuiPaper: {
    defaultProps: {
      elevation: 0,
    },
    styleOverrides: {
      root: {
        backgroundColor: mode === "dark" ? "#111927" : lightPalette.background.paper,
        transition: "background-color 0.3s ease",
      },
    },
  },
  MuiDialog: {
    styleOverrides: {
      paper: {
        backgroundColor: mode === "dark" ? "#111927" : lightPalette.background.paper,
        border: `1px solid ${alpha(mode === "dark" ? "#00d4ff" : lightPalette.primary.main, 0.1)}`,
      },
    },
  },
});

export const createAppTheme = (mode: PaletteMode) =>
  createTheme({
    palette: mode === "light" ? lightPalette : darkPalette,
    typography: baseTypography,
    spacing: 8,
    shape: {
      borderRadius: 8,
    },
    components: components(mode),
  });
