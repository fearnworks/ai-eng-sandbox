import { Box, Button, Paper, Typography } from "@mui/material";
import { Component, type ErrorInfo, type ReactNode } from "react";
import { ErrorAlert } from "./ErrorAlert";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Fallback UI component */
  fallback?: (error: Error, reset: () => void) => ReactNode;
  /** Error callback */
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error boundary component to catch and handle rendering errors.
 *
 * @example
 * ```tsx
 * <ErrorBoundary onError={(error) => console.error(error)}>
 *   <App />
 * </ErrorBoundary>
 * ```
 *
 * @example With custom fallback
 * ```tsx
 * <ErrorBoundary
 *   fallback={(error, reset) => (
 *     <div>
 *       <h1>Something went wrong</h1>
 *       <button onClick={reset}>Try again</button>
 *     </div>
 *   )}
 * >
 *   <App />
 * </ErrorBoundary>
 * ```
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Call optional error callback
    this.props.onError?.(error, errorInfo);
  }

  resetError = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError && this.state.error) {
      // Use custom fallback if provided
      if (this.props.fallback) {
        return this.props.fallback(this.state.error, this.resetError);
      }

      // Default fallback UI
      return (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            minHeight: "100vh",
            p: 3,
            backgroundColor: "background.default",
          }}
        >
          <Paper
            sx={{
              maxWidth: 600,
              p: 4,
              textAlign: "center",
            }}
          >
            <Typography variant="h4" gutterBottom color="error">
              Something went wrong
            </Typography>
            <Typography variant="body1" color="text.secondary" paragraph>
              An unexpected error occurred. Please try refreshing the page.
            </Typography>

            <Box sx={{ mt: 3, mb: 3 }}>
              <ErrorAlert error={this.state.error} title="Error Details" severity="error" />
            </Box>

            {import.meta.env.DEV && this.state.error.stack && (
              <Paper
                variant="outlined"
                sx={{
                  mt: 2,
                  p: 2,
                  textAlign: "left",
                  backgroundColor: "grey.50",
                  maxHeight: "200px",
                  overflow: "auto",
                }}
              >
                <Typography variant="caption" component="pre" sx={{ whiteSpace: "pre-wrap", fontFamily: "monospace" }}>
                  {this.state.error.stack}
                </Typography>
              </Paper>
            )}

            <Button variant="contained" onClick={this.resetError} sx={{ mt: 3 }}>
              Try Again
            </Button>
          </Paper>
        </Box>
      );
    }

    return this.props.children;
  }
}
