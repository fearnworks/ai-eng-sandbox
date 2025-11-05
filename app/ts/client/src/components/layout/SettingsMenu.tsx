import SettingsIcon from "@mui/icons-material/Settings";
import { Box, Divider, FormControlLabel, IconButton, List, ListItem, Popover, Switch, Typography } from "@mui/material";
import { useId, useState } from "react";
import { useDevToolsSettings } from "../../contexts";

/**
 * Settings menu component that provides controls for developer tools
 *
 * Displays a popover menu with toggle switches for TanStack Router Devtools
 * and TanStack Query Devtools. Settings are automatically persisted across sessions.
 *
 * @example
 * ```tsx
 * function AppBar() {
 *   return (
 *     <Toolbar>
 *       <Typography variant="h6">My App</Typography>
 *       <Box sx={{ marginLeft: 'auto' }}>
 *         <SettingsMenu />
 *       </Box>
 *     </Toolbar>
 *   );
 * }
 * ```
 */
export function SettingsMenu() {
  const settingsMenuId = useId();
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const { settings, updateSettings } = useDevToolsSettings();

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const open = Boolean(anchorEl);

  return (
    <>
      <IconButton
        color="inherit"
        onClick={handleClick}
        aria-label="Open settings menu"
        aria-controls={open ? settingsMenuId : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
      >
        <SettingsIcon />
      </IconButton>
      <Popover
        id={settingsMenuId}
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: "bottom",
          horizontal: "right",
        }}
        transformOrigin={{
          vertical: "top",
          horizontal: "right",
        }}
      >
        <Box sx={{ minWidth: 280, py: 1 }}>
          <Box sx={{ px: 2, py: 1 }}>
            <Typography variant="subtitle2" color="text.secondary">
              Developer Tools
            </Typography>
          </Box>
          <Divider />
          <List>
            <ListItem>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.showRouterDevtools}
                    onChange={(e) => updateSettings({ showRouterDevtools: e.target.checked })}
                    aria-label="Toggle Router Devtools"
                  />
                }
                label="Router Devtools"
                sx={{ width: "100%" }}
              />
            </ListItem>
            <ListItem>
              <FormControlLabel
                control={
                  <Switch
                    checked={settings.showQueryDevtools}
                    onChange={(e) => updateSettings({ showQueryDevtools: e.target.checked })}
                    aria-label="Toggle Query Devtools"
                  />
                }
                label="Query Devtools"
                sx={{ width: "100%" }}
              />
            </ListItem>
          </List>
        </Box>
      </Popover>
    </>
  );
}
