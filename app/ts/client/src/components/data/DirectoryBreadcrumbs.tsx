import { Home as HomeIcon } from "@mui/icons-material";
import { Box, Breadcrumbs, Typography } from "@mui/material";
import { Link } from "@tanstack/react-router";

/**
 * DirectoryBreadcrumbs component props
 */
export interface DirectoryBreadcrumbsProps {
  /**
   * Current directory path (e.g., ".claude/references")
   */
  currentPath: string;
}

/**
 * DirectoryBreadcrumbs - Breadcrumb navigation for directory paths
 *
 * Displays a breadcrumb trail showing the current directory path with
 * clickable segments for navigation. Includes a home icon for root.
 *
 * @example
 * ```tsx
 * <DirectoryBreadcrumbs
 *   currentPath=".claude/references"
 *   onNavigate={(path) => console.log("Navigate to:", path)}
 * />
 * ```
 */
export function DirectoryBreadcrumbs({ currentPath }: DirectoryBreadcrumbsProps) {
  // Parse path into segments
  const pathParts = currentPath.split("/").filter(Boolean);

  return (
    <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
      <Breadcrumbs aria-label="directory navigation">
        {/* Home/root link */}
        <Link
          to="/workbench/$"
          params={{ _splat: "" }}
          style={{ textDecoration: "none", display: "flex", alignItems: "center", gap: "4px" }}
        >
          <HomeIcon fontSize="small" />
          <Typography variant="body2" color="primary">
            Workbench
          </Typography>
        </Link>

        {/* Path segments */}
        {pathParts.map((part, index) => {
          const isLast = index === pathParts.length - 1;
          const pathTo = pathParts.slice(0, index + 1).join("/");

          return isLast ? (
            <Typography key={part} color="text.primary" variant="body2">
              {part}
            </Typography>
          ) : (
            <Link key={part} to="/workbench/$" params={{ _splat: pathTo }} style={{ textDecoration: "none" }}>
              <Typography variant="body2" color="primary">
                {part}
              </Typography>
            </Link>
          );
        })}
      </Breadcrumbs>
    </Box>
  );
}
