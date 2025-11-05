import { Description as DescriptionIcon } from "@mui/icons-material";
import { Box, Paper, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import { useNavigate } from "@tanstack/react-router";
import { FileBrowser } from "@/components/data/FileBrowser";
import { FileViewer } from "@/components/data/FileViewer";
import { MainContent } from "@/components/layout/MainContent";
import { ResizableDrawer } from "@/components/layout/ResizableDrawer";
import { Route } from "@/routes/workbench/$";
import type { WorkbenchSearch } from "@/schemas/workbench-search.schema";

/**
 * WorkbenchBrowserPage - Complete workbench file browser interface
 *
 * Provides a resizable sidebar drawer layout with file browser on the left
 * and file viewer on the right. Allows users to navigate and view
 * project documentation, specifications, and references.
 *
 * State is derived from URL:
 * - Current directory path from route params._splat
 * - Selected file from route search.file
 * - View mode from route search.view
 */
export function WorkbenchBrowserPage() {
  // Read state from URL params and search params
  const { _splat: currentPath = "" } = Route.useParams();
  const { file: selectedFile, view } = Route.useSearch();
  const navigate = useNavigate({ from: "/workbench/$" });

  // Determine if selected file is markdown
  const isMarkdownFile =
    selectedFile && (selectedFile.toLowerCase().endsWith(".md") || selectedFile.toLowerCase().endsWith(".markdown"));

  const handleViewChange = (_event: React.MouseEvent<HTMLElement>, newView: "raw" | "rendered" | null) => {
    if (newView !== null) {
      navigate({
        search: (prev: WorkbenchSearch) => ({ ...prev, view: newView }),
      });
    }
  };

  return (
    <MainContent maxWidth={false} disablePadding>
      <Box
        sx={{
          display: "grid",
          gridTemplateColumns: "auto 1fr",
          height: "calc(100vh - 64px)", // Subtract AppBar height
        }}
      >
        {/* Resizable sidebar with file browser */}
        <ResizableDrawer defaultWidth={300} minWidth={200} maxWidth={600} storageKey="workbench-sidebar-width">
          <FileBrowser currentPath={currentPath} height="100%" />
        </ResizableDrawer>

        {/* Main content area with file viewer */}
        <Box sx={{ p: 3, overflow: "auto", display: "flex", flexDirection: "column" }}>
          <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", mb: 2 }}>
            <Typography variant="h6">File Viewer</Typography>
            {isMarkdownFile && (
              <ToggleButtonGroup
                value={view || "rendered"}
                exclusive
                onChange={handleViewChange}
                size="small"
                aria-label="view mode"
              >
                <ToggleButton value="rendered" aria-label="rendered view">
                  Preview
                </ToggleButton>
                <ToggleButton value="raw" aria-label="raw view">
                  Raw
                </ToggleButton>
              </ToggleButtonGroup>
            )}
          </Box>
          {selectedFile ? (
            <FileViewer path={selectedFile} view={view} maxHeight="100%" />
          ) : (
            <Paper
              sx={{
                flexGrow: 1,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 2,
                border: "2px dashed",
                borderColor: "divider",
              }}
            >
              <DescriptionIcon sx={{ fontSize: 64, color: "text.secondary" }} />
              <Typography variant="h6" color="text.secondary">
                Select a file to view its contents
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Navigate through .claude/ and specs/ directories
              </Typography>
            </Paper>
          )}
        </Box>
      </Box>
    </MainContent>
  );
}
