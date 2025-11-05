import { Box, Button, Card, CardContent, Skeleton, Stack, Typography } from "@mui/material";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { SearchFilters } from "@/components/workbench/SearchFilters";
import { SearchResults } from "@/components/workbench/SearchResults";
import { useWorkbenchSearch } from "@/hooks/api/useWorkbenchSearch";

/**
 * Search params validation schema
 *
 * Validates URL search parameters for the search page.
 * All params are optional except 'q' (query string).
 */
const searchParamsSchema = z.object({
  /** Search query string (required) */
  q: z.string().min(1),

  /** Filter by tag */
  tag: z.string().optional(),

  /** Filter by category */
  category: z.string().optional(),

  /** Filter by document status */
  status: z.enum(["draft", "review", "stable", "deprecated", "archived"]).optional(),

  /** Filter by path prefix */
  path: z.string().optional(),

  /** Filter by file type/extension */
  file_type: z.string().optional(),
});

/**
 * Workbench search results route
 *
 * Route: /workbench/search?q=...&tag=...&category=...
 *
 * Displays search results with infinite scroll pagination.
 * Phase 4 will replace placeholder UI with rich result cards.
 */
/**
 * Search results page component
 *
 * Displays search results with loading, error, and empty states.
 * Uses infinite query for pagination with Intersection Observer.
 */
function workbenchSearchRoute() {
  const navigate = useNavigate();
  const search = Route.useSearch();
  const { q, ...initialFilters } = search;

  const [filters, setFilters] = useState(initialFilters);

  // Use search hook with filters
  const queryResult = useWorkbenchSearch(q, filters);

  // Update URL when filters change
  const handleFiltersChange = (newFilters: typeof filters) => {
    setFilters(newFilters);
    navigate({
      to: "/workbench/search",
      search: { q, ...newFilters },
      replace: true,
    });
  };

  // Loading state with skeleton cards
  if (queryResult.isLoading) {
    return (
      <Box p={3}>
        <Skeleton variant="text" width="60%" height={40} sx={{ mb: 3 }} />
        <Stack spacing={2}>
          {["one", "two", "three", "four", "five"].map((label) => (
            <Card key={`loading-card-${label}`} variant="outlined">
              <CardContent>
                <Skeleton variant="text" width="40%" height={30} />
                <Skeleton variant="text" width="70%" sx={{ mt: 1 }} />
                <Stack direction="row" spacing={1} mt={2}>
                  <Skeleton variant="rounded" width={80} height={24} />
                  <Skeleton variant="rounded" width={80} height={24} />
                </Stack>
                <Skeleton variant="rounded" height={60} sx={{ mt: 2 }} />
              </CardContent>
            </Card>
          ))}
        </Stack>
      </Box>
    );
  }

  // Error state
  if (queryResult.isError) {
    return (
      <Box p={3}>
        <Typography variant="h5" color="error" gutterBottom>
          Search Error
        </Typography>
        <Typography color="text.secondary" mb={2}>
          {queryResult.error?.message || "An unknown error occurred"}
        </Typography>
        <Button variant="outlined" onClick={() => queryResult.refetch()}>
          Retry
        </Button>
      </Box>
    );
  }

  // Empty state
  const allResults = queryResult.data?.pages.flatMap((p) => p.results) || [];
  if (allResults.length === 0) {
    return (
      <Box p={3}>
        <Typography variant="h4" gutterBottom>
          No results found for "{q}"
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={2}>
          Try different keywords or adjust your filters.
        </Typography>
        <Button variant="outlined" onClick={() => navigate({ to: "/workbench" })}>
          Back to Browse
        </Button>
      </Box>
    );
  }

  return (
    <Box p={3}>
      <Typography variant="h4" gutterBottom>
        Search Results for "{q}"
      </Typography>

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          gap: 3,
          mt: 1,
        }}
      >
        {/* Filters sidebar */}
        <Box sx={{ width: { xs: "100%", md: "25%" }, flexShrink: 0 }}>
          <SearchFilters filters={filters} onFiltersChange={handleFiltersChange} />
        </Box>

        {/* Results */}
        <Box sx={{ flexGrow: 1 }}>
          <SearchResults queryResult={queryResult} query={q} />
        </Box>
      </Box>
    </Box>
  );
}

export const Route = createFileRoute("/workbench/search")({
  validateSearch: searchParamsSchema,
  component: workbenchSearchRoute,
});
