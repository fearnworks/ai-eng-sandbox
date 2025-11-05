import DashboardIcon from "@mui/icons-material/Dashboard";
import DescriptionIcon from "@mui/icons-material/Description";
import MenuIcon from "@mui/icons-material/Menu";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import { AppBar, alpha, Box, Button, IconButton, Toolbar, Typography, useTheme } from "@mui/material";
import { Link, useMatchRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useState } from "react";
import { phoenixUiEndpoint } from "@/lib/env";
import { SettingsMenu } from "./SettingsMenu";
import { Sidebar } from "./Sidebar";

interface AppLayoutProps {
  /** Main content */
  children: ReactNode;
  /** Show sidebar */
  showSidebar?: boolean;
  /** Fixed header */
  fixedHeader?: boolean;
  /** App title in header */
  title?: string;
}

/**
 * Main application layout with header, optional sidebar, and content area.
 *
 * @example
 * ```tsx
 * <AppLayout title="AgentEnv" showSidebar>
 *   <PageContent />
 * </AppLayout>
 * ```
 */
export function AppLayout({ children, showSidebar = false, fixedHeader = true, title = "AgentEnv" }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const theme = useTheme();
  const phoenixUrl = phoenixUiEndpoint.trim();
  const showPhoenixLink = phoenixUrl.length > 0;

  // Try to get router match function, but handle case where component is used outside router
  let matchRoute: ReturnType<typeof useMatchRoute> | undefined;
  try {
    // biome-ignore lint/correctness/useHookAtTopLevel: This is intentional - component can be used outside router context
    matchRoute = useMatchRoute();
  } catch {
    matchRoute = undefined;
  }

  const headerTextColor = theme.palette.text.primary;
  const hoverBorder = alpha(theme.palette.primary.main, theme.palette.mode === "dark" ? 0.6 : 0.35);
  const hoverBackground = alpha(theme.palette.primary.main, theme.palette.mode === "dark" ? 0.25 : 0.12);

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);

  // Navigation items for app bar
  const navItems = [
    { label: "Dashboard", to: "/" as const, icon: <DashboardIcon /> },
    { label: "Workbench", to: "/workbench/$" as const, params: { _splat: "" }, icon: <DescriptionIcon /> },
    { label: "Agents", to: "/agents/" as const, icon: <SmartToyIcon /> },
  ];

  return (
    <Box sx={{ display: "flex", minHeight: "100vh", flexDirection: "column" }}>
      {/* Header */}
      <AppBar
        color="primary"
        position={fixedHeader ? "fixed" : "static"}
        sx={{
          zIndex: (innerTheme) => innerTheme.zIndex.drawer + 1,
        }}
      >
        <Toolbar sx={{ color: headerTextColor }}>
          {showSidebar && (
            <IconButton
              color="inherit"
              aria-label="open drawer"
              edge="start"
              onClick={toggleSidebar}
              sx={{ mr: 2, display: { sm: "none" } }}
            >
              <MenuIcon />
            </IconButton>
          )}
          <Typography variant="h6" component="div" sx={{ mr: 2, color: headerTextColor }}>
            {title}
          </Typography>

          {/* Navigation buttons in app bar */}
          <Box sx={{ flexGrow: 1, display: "flex", gap: 0.5 }}>
            {navItems.map((item) => {
              const isActive = matchRoute ? matchRoute({ to: item.to, fuzzy: true }) : false;
              const linkProps: { to: typeof item.to; params?: typeof item.params } = {
                to: item.to,
                ...(item.params && { params: item.params }),
              };
              return (
                <Link key={item.to} {...linkProps} style={{ textDecoration: "none" }}>
                  <Button
                    color="inherit"
                    startIcon={item.icon}
                    sx={{
                      color: headerTextColor,
                      borderBottom: isActive ? "2px solid" : "2px solid transparent",
                      borderRadius: 0,
                      px: 1.5,
                      "&:hover": {
                        borderBottomColor: hoverBorder,
                        backgroundColor: hoverBackground,
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                </Link>
              );
            })}
          </Box>

          {showPhoenixLink && (
            <Button
              component="a"
              href={phoenixUrl}
              target="_blank"
              rel="noopener noreferrer"
              color="inherit"
              startIcon={<OpenInNewIcon fontSize="small" />}
              sx={{
                ml: 1,
                color: headerTextColor,
                "&:hover": {
                  backgroundColor: hoverBackground,
                },
              }}
              aria-label="Open Phoenix UI in new tab"
            >
              Phoenix UI
            </Button>
          )}

          {/* Settings menu in top-right corner */}
          <Box sx={{ marginLeft: "auto" }}>
            <SettingsMenu />
          </Box>
        </Toolbar>
      </AppBar>

      <Box sx={{ display: "flex", flex: 1 }}>
        {/* Sidebar */}
        {showSidebar && (
          <Sidebar
            open={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            items={[
              { label: "Dashboard", to: "/", icon: <DashboardIcon /> },
              { label: "Workbench", to: "/workbench/$", params: { _splat: "" }, icon: <DescriptionIcon /> },
              { label: "Agents", to: "/agents/create", icon: <SmartToyIcon /> },
            ]}
            permanent
          />
        )}

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            display: "flex",
            flexDirection: "column",
            ...(fixedHeader && {
              mt: "40px", // AppBar height
            }),
            backgroundColor: theme.palette.background.default,
          }}
        >
          {children}
        </Box>
      </Box>
    </Box>
  );
}
