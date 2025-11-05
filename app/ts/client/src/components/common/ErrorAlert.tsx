import type { AlertProps } from "@mui/material";
import { Alert, AlertTitle, Box, Button } from "@mui/material";

interface ErrorAlertProps {
  /** Error message or Error object */
  error: Error | string;
  /** Alert severity */
  severity?: AlertProps["severity"];
  /** Optional title */
  title?: string;
  /** Optional retry action */
  onRetry?: () => void;
  /** Optional dismiss action */
  onDismiss?: () => void;
}

/**
 * Error alert component for displaying error messages with optional actions.
 *
 * @example
 * ```tsx
 * <ErrorAlert error="Failed to load data" onRetry={refetch} />
 * ```
 *
 * @example With Error object
 * ```tsx
 * <ErrorAlert
 *   error={new Error('Network error')}
 *   title="Connection Failed"
 *   onRetry={() => retry()}
 *   onDismiss={() => setError(null)}
 * />
 * ```
 */
export function ErrorAlert({ error, severity = "error", title = "Error", onRetry, onDismiss }: ErrorAlertProps) {
  const errorMessage = error instanceof Error ? error.message : error;

  return (
    <Alert
      severity={severity}
      {...(onDismiss && {
        onClose: (_event: React.SyntheticEvent<Element, Event>) => onDismiss(),
      })}
      {...(onRetry && {
        action: (
          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            <Button color="inherit" size="small" onClick={onRetry}>
              Retry
            </Button>
          </Box>
        ),
      })}
    >
      {title && <AlertTitle>{title}</AlertTitle>}
      {errorMessage}
    </Alert>
  );
}
