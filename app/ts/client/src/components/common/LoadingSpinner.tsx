import type { CircularProgressProps } from "@mui/material";
import { alpha, Box, CircularProgress, Typography, useTheme } from "@mui/material";

interface LoadingSpinnerProps {
  /** Size of the spinner */
  size?: CircularProgressProps["size"];
  /** Optional loading message */
  message?: string;
  /** Center the spinner in container */
  center?: boolean;
  /** Full screen overlay */
  fullScreen?: boolean;
}

/**
 * Loading spinner component for async operations.
 *
 * @example
 * ```tsx
 * <LoadingSpinner message="Loading data..." center />
 * ```
 *
 * @example Full screen overlay
 * ```tsx
 * <LoadingSpinner fullScreen message="Please wait..." />
 * ```
 */
export function LoadingSpinner({ size = 40, message, center = false, fullScreen = false }: LoadingSpinnerProps) {
  const theme = useTheme();
  const spinner = (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 2,
        ...(fullScreen && {
          position: "fixed",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: alpha(
            theme.palette.mode === "dark" ? theme.palette.background.default : theme.palette.background.paper,
            theme.palette.mode === "dark" ? 0.9 : 0.85,
          ),
          zIndex: 9999,
          justifyContent: "center",
        }),
        ...(center &&
          !fullScreen && {
            justifyContent: "center",
            minHeight: "200px",
          }),
      }}
    >
      <CircularProgress size={size} color="primary" />
      {message && (
        <Typography variant="body2" color="text.secondary">
          {message}
        </Typography>
      )}
    </Box>
  );

  return spinner;
}
