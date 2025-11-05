import {
  alpha,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  useTheme,
} from "@mui/material";
import { Link, useMatchRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

const DRAWER_WIDTH = 240;

export interface NavItem {
  label: string;
  icon?: ReactNode;
  to: string;
  params?: Record<string, unknown>;
}

interface SidebarProps {
  /** Navigation items */
  items: NavItem[];
  /** Open state */
  open: boolean;
  /** Close callback */
  onClose: () => void;
  /** Permanent drawer on desktop */
  permanent?: boolean;
}

/**
 * Navigation sidebar component with responsive behavior.
 *
 * @example
 * ```tsx
 * import { HomeIcon, SettingsIcon } from '@mui/icons-material';
 *
 * <Sidebar
 *   items={[
 *     { label: 'Home', to: '/', icon: <HomeIcon /> },
 *     { label: 'Settings', to: '/settings', icon: <SettingsIcon /> }
 *   ]}
 *   open={sidebarOpen}
 *   onClose={() => setSidebarOpen(false)}
 *   permanent
 * />
 * ```
 */
export function Sidebar({ items, open, onClose, permanent = false }: SidebarProps) {
  const theme = useTheme();

  // Try to get router match function, but handle case where component is used outside router
  let matchRoute: ReturnType<typeof useMatchRoute> | undefined;
  try {
    // biome-ignore lint/correctness/useHookAtTopLevel: This is intentional - component can be used outside router context
    matchRoute = useMatchRoute();
  } catch {
    matchRoute = undefined;
  }

  const drawerContent = (
    <>
      <Toolbar />
      <List>
        {items.map((item) => {
          const isActive = matchRoute ? matchRoute({ to: item.to, fuzzy: true }) : false;
          const linkProps: { to: typeof item.to; params?: typeof item.params } = {
            to: item.to,
            ...(item.params && { params: item.params }),
          };
          return (
            <ListItem key={item.to} disablePadding>
              <Link {...linkProps} style={{ textDecoration: "none", color: "inherit", width: "100%" }}>
                <ListItemButton
                  selected={!!isActive}
                  sx={{
                    "&.Mui-selected": {
                      backgroundColor: alpha(theme.palette.primary.main, theme.palette.mode === "dark" ? 0.3 : 0.12),
                      color: theme.palette.primary.contrastText,
                      "& .MuiListItemIcon-root": {
                        color: theme.palette.primary.contrastText,
                      },
                    },
                  }}
                >
                  {item.icon && <ListItemIcon sx={{ color: theme.palette.text.secondary }}>{item.icon}</ListItemIcon>}
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </Link>
            </ListItem>
          );
        })}
      </List>
    </>
  );

  return (
    <>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={open}
        onClose={onClose}
        ModalProps={{
          keepMounted: true, // Better mobile performance
        }}
        sx={{
          display: { xs: "block", sm: permanent ? "none" : "block" },
          "& .MuiDrawer-paper": {
            boxSizing: "border-box",
            width: DRAWER_WIDTH,
            backgroundColor: theme.palette.background.paper,
            color: theme.palette.text.primary,
          },
        }}
      >
        {drawerContent}
      </Drawer>

      {/* Desktop permanent drawer */}
      {permanent && (
        <Drawer
          variant="permanent"
          sx={{
            display: { xs: "none", sm: "block" },
            width: DRAWER_WIDTH,
            flexShrink: 0,
            "& .MuiDrawer-paper": {
              width: DRAWER_WIDTH,
              boxSizing: "border-box",
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
            },
          }}
          open
        >
          {drawerContent}
        </Drawer>
      )}
    </>
  );
}
