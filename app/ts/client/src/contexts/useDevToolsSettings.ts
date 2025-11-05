import { useContext } from "react";
import { DevToolsContext, type DevToolsContextValue } from "./DevToolsContextBase";

/**
 * Hook to access devtools settings from the nearest DevToolsProvider.
 *
 * @throws {Error} if called outside of a DevToolsProvider tree
 */
export function useDevToolsSettings(): DevToolsContextValue {
  const context = useContext(DevToolsContext);
  if (!context) {
    // biome-ignore lint/security/noSecrets: User-facing error message without sensitive data
    throw new Error("useDevToolsSettings must be used within a DevToolsProvider");
  }
  return context;
}
