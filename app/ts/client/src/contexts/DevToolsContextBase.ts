import { createContext } from "react";

/**
 * Settings for controlling developer tools visibility.
 */
export interface DevToolsSettings {
  /** Whether to show TanStack Router Devtools */
  showRouterDevtools: boolean;
  /** Whether to show TanStack Query Devtools */
  showQueryDevtools: boolean;
}

/**
 * Context value for devtools settings.
 */
export interface DevToolsContextValue {
  /** Current devtools settings */
  settings: DevToolsSettings;
  /** Update devtools settings */
  updateSettings: (settings: Partial<DevToolsSettings>) => void;
}

export const DevToolsContext = createContext<DevToolsContextValue | undefined>(undefined);
