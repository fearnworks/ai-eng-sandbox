import { createFileRoute } from "@tanstack/react-router";
import { apiClient } from "@/api/client";
import { workbenchBrowseQueryKey } from "@/hooks/api/useWorkbenchBrowse";
import { WorkbenchBrowserPage } from "@/pages/WorkbenchBrowserPage";
import { DirectoryListingSchema } from "@/schemas/workbench.schema";
import { WorkbenchSearchSchema } from "@/schemas/workbench-search.schema";

/**
 * Workbench splat route - captures directory paths
 *
 * This route matches any path under /workbench including:
 * - /workbench (empty path, shows root directories)
 * - /workbench/.claude (shows .claude directory contents)
 * - /workbench/.claude/references (shows references subdirectory)
 * - /workbench/specs/workbench-files-api (shows nested spec directory)
 *
 * The captured path is available in params._splat
 * Selected file is available in search.file
 */
export const Route = createFileRoute("/workbench/$")({
  validateSearch: WorkbenchSearchSchema,

  /**
   * Loader prefetches directory data for instant navigation
   *
   * Uses TanStack Query's ensureQueryData to prefetch and cache
   * directory listings, making navigation feel instant.
   */
  loader: async ({ context, params }) => {
    const path = params._splat || "";

    // Prefetch directory listing
    await context.queryClient.ensureQueryData({
      queryKey: workbenchBrowseQueryKey(path),
      queryFn: async () => {
        const response = await apiClient.workbench.browse(path);
        return DirectoryListingSchema.parse(response);
      },
    });
  },

  component: WorkbenchBrowserPage,
});
