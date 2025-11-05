import type { PaletteMode } from "@mui/material";
import { createAppTheme } from "@/theme/createAppTheme";

/**
 * Convenience helper to build the application theme.
 */
export { createAppTheme } from "@/theme/createAppTheme";

/**
 * Default light theme (kept for compatibility with existing imports).
 */
export const theme = createAppTheme("light");

/**
 * Utility to generate a theme with the provided mode.
 */
export const createThemeForMode = (mode: PaletteMode) => createAppTheme(mode);
