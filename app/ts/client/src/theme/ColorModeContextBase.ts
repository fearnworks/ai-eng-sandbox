import type { PaletteMode } from "@mui/material";
import { createContext } from "react";

export interface ColorModeContextValue {
  mode: PaletteMode;
  /** Optional manual override for future toggles. */
  setMode: (mode: PaletteMode) => void;
}

export const ColorModeContext = createContext<ColorModeContextValue | undefined>(undefined);
