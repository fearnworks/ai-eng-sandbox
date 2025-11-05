import { Box, Drawer } from "@mui/material";
import { useResizableWidth } from "@/hooks/useResizableWidth";

/**
 * ResizableDrawer component props
 */
export interface ResizableDrawerProps {
  /**
   * Drawer content
   */
  children: React.ReactNode;

  /**
   * Default width in pixels
   * @default 300
   */
  defaultWidth?: number;

  /**
   * Minimum width in pixels
   * @default 200
   */
  minWidth?: number;

  /**
   * Maximum width in pixels
   * @default 600
   */
  maxWidth?: number;

  /**
   * localStorage key for persistence
   * @default 'drawer-width'
   */
  storageKey?: string;
}

/**
 * ResizableDrawer - Permanent drawer with drag-to-resize functionality
 *
 * Provides a Material UI permanent drawer with a resize handle on the right edge.
 * Width persists to localStorage and is constrained to min/max bounds.
 * Desktop-only implementation with no mobile/responsive behavior.
 *
 * @example
 * ```tsx
 * <ResizableDrawer
 *   defaultWidth={300}
 *   minWidth={200}
 *   maxWidth={600}
 *   storageKey="sidebar-width"
 * >
 *   <FileBrowser currentPath={path} />
 * </ResizableDrawer>
 * ```
 */
export function ResizableDrawer({
  children,
  defaultWidth = 300,
  minWidth = 200,
  maxWidth = 600,
  storageKey = "drawer-width",
}: ResizableDrawerProps) {
  const { width, handleMouseDown, isResizing } = useResizableWidth({
    defaultWidth,
    minWidth,
    maxWidth,
    storageKey,
  });

  return (
    <Drawer
      variant="permanent"
      sx={{
        width,
        flexShrink: 0,
        "& .MuiDrawer-paper": {
          width,
          boxSizing: "border-box",
          position: "relative",
          height: "100%",
          border: "none",
          borderRight: 1,
          borderColor: "divider",
        },
      }}
    >
      {/* Drawer content */}
      <Box sx={{ height: "100%", overflow: "hidden" }}>{children}</Box>

      {/* Resize handle */}
      <Box
        onMouseDown={handleMouseDown}
        data-testid="resize-handle"
        sx={(theme) => ({
          position: "absolute",
          right: 0,
          top: 0,
          width: 5,
          height: "100%",
          cursor: "col-resize",
          backgroundColor: "transparent",
          "&:hover": {
            backgroundColor: theme.palette.divider,
          },
          transition: "background-color 0.2s",
          zIndex: theme.zIndex.drawer + 1,
          ...(isResizing && {
            backgroundColor: theme.palette.primary.main,
          }),
        })}
      />
    </Drawer>
  );
}
