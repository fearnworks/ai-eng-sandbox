import type { QueryClient } from "@tanstack/react-query";
import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { AppLayout } from "@/components/layout/AppLayout";
import { useDevToolsSettings } from "@/hooks";

/**
 * Router context type
 *
 * Provides access to shared services like QueryClient in route loaders
 */
export interface RouterContext {
  queryClient: QueryClient;
}

function rootComponent() {
  const appName = import.meta.env.VITE_APP_NAME;
  const { settings } = useDevToolsSettings();

  return (
    <AppLayout title={appName}>
      <Outlet />
      {import.meta.env.DEV && settings.showRouterDevtools && <TanStackRouterDevtools position="bottom-right" />}
    </AppLayout>
  );
}

export const Route = createRootRouteWithContext<RouterContext>()({
  component: rootComponent,
});
