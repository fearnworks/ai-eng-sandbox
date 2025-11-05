import { type ReactNode, useEffect, useMemo, useState } from "react";
import { DevToolsContext, type DevToolsSettings } from "./DevToolsContextBase";

const STORAGE_KEY = "agentenv-devtools-settings";

const DEFAULT_SETTINGS: DevToolsSettings = {
  showRouterDevtools: false,
  showQueryDevtools: true,
};

/**
 * Load settings from localStorage with fallback to defaults
 */
function loadSettings(): DevToolsSettings {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return {
        showRouterDevtools: parsed.showRouterDevtools ?? DEFAULT_SETTINGS.showRouterDevtools,
        showQueryDevtools: parsed.showQueryDevtools ?? DEFAULT_SETTINGS.showQueryDevtools,
      };
    }
  } catch {
    // Silently fail and use defaults if localStorage is unavailable or data is corrupted
  }
  return DEFAULT_SETTINGS;
}

/**
 * Save settings to localStorage
 */
function saveSettings(settings: DevToolsSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Silently fail if localStorage is unavailable or quota exceeded
  }
}

/**
 * Props for DevToolsProvider component
 */
export interface DevToolsProviderProps {
  /** Child components */
  children: ReactNode;
}

/**
 * Provider component for devtools settings
 *
 * Manages the visibility state of TanStack Router and Query devtools,
 * with automatic persistence to localStorage.
 *
 * @example
 * ```tsx
 * function App() {
 *   return (
 *     <DevToolsProvider>
 *       <YourApp />
 *     </DevToolsProvider>
 *   );
 * }
 * ```
 */
export function DevToolsProvider({ children }: DevToolsProviderProps) {
  const [settings, setSettings] = useState<DevToolsSettings>(loadSettings);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const updateSettings = useMemo(
    () => (updates: Partial<DevToolsSettings>) => {
      setSettings((prev) => ({ ...prev, ...updates }));
    },
    [],
  );

  const value = useMemo(() => ({ settings, updateSettings }), [settings, updateSettings]);

  return <DevToolsContext.Provider value={value}>{children}</DevToolsContext.Provider>;
}

/**
 * Hook to access devtools settings
 *
 * @returns Current devtools settings and update function
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { settings, updateSettings } = useDevToolsSettings();
 *
 *   const handleToggle = () => {
 *     updateSettings({ showRouterDevtools: !settings.showRouterDevtools });
 *   };
 *
 *   return (
 *     <button onClick={handleToggle}>
 *       Toggle Router Devtools ({settings.showRouterDevtools ? 'On' : 'Off'})
 *     </button>
 *   );
 * }
 * ```
 *
 * @throws {Error} If used outside of DevToolsProvider
 */
