import { QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { createRouter, RouterProvider } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { ErrorBoundary } from "@/components/common/ErrorBoundary";
import { DevToolsProvider, useDevToolsSettings } from "@/contexts";
import "@/lib/env"; // Validates environment variables at startup
import { queryClient } from "@/lib/queryClient";
import { routeTree } from "@/routeTree.gen";
import { ColorModeProvider } from "@/theme/ColorModeContext";

// Create the router instance with context
const router = createRouter({
  routeTree,
  context: {
    queryClient,
  },
});

// Wrapper component to conditionally render Query Devtools based on settings
export function QueryDevtoolsWrapper() {
  const { settings } = useDevToolsSettings();
  return settings.showQueryDevtools ? <ReactQueryDevtools initialIsOpen={false} /> : null;
}

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found. Make sure index.html has a div with id='root'");
}

createRoot(rootElement).render(
  <StrictMode>
    <ErrorBoundary
      onError={(error, errorInfo) => {
        // In production, send to error tracking service (e.g., Sentry)
        // Example: Sentry.captureException(error, { extra: errorInfo });
        void error;
        void errorInfo;
      }}
    >
      <QueryClientProvider client={queryClient}>
        <DevToolsProvider>
          <ColorModeProvider>
            <RouterProvider router={router} />
          </ColorModeProvider>
          {/* React Query Devtools (conditionally rendered based on user settings) */}
          <QueryDevtoolsWrapper />
        </DevToolsProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </StrictMode>,
);
