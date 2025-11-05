import { useContext } from "react";
import { ColorModeContext, type ColorModeContextValue } from "./ColorModeContextBase";

/**
 * Access the current color mode settings provided by ColorModeProvider.
 *
 * @throws {Error} if the hook is used outside of a ColorModeProvider
 */
export function useColorMode(): ColorModeContextValue {
  const value = useContext(ColorModeContext);
  if (!value) {
    // biome-ignore lint/security/noSecrets: User-facing error message without sensitive data
    throw new Error("useColorMode must be used within a ColorModeProvider");
  }
  return value;
}
