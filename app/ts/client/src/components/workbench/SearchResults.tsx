import { Box, Button, CircularProgress, Stack, Typography } from "@mui/material";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { useEffect, useRef } from "react";
import type { SearchResponse } from "../../schemas/search.schema";
import { SearchResultCard } from "./SearchResultCard";

interface SearchResultsProps {
  /**
   * TanStack Query infinite query result
   */
  queryResult: UseInfiniteQueryResult<InfiniteData<SearchResponse>, Error>;
  /**
   * Search query for highlighting
   */
  query: string;
}

export function SearchResults({ queryResult, query }: SearchResultsProps) {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = queryResult;

  // Intersection Observer for infinite scroll
  const loadMoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loadMoreRef.current || !hasNextPage || isFetchingNextPage) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          fetchNextPage();
        }
      },
      { threshold: 0.1 },
    );

    observer.observe(loadMoreRef.current);

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  // Flatten all pages
  const allResults = data?.pages.flatMap((page) => page.results) || [];
  const total = data?.pages[0]?.total || 0;
  const tookMs = data?.pages[0]?.took_ms || 0;

  return (
    <Box>
      {/* Results header */}
      <Box mb={3}>
        <Typography variant="body1" color="text.secondary">
          {total} {total === 1 ? "result" : "results"} found
          {tookMs > 0 && ` in ${tookMs}ms`}
        </Typography>
      </Box>

      {/* Results list */}
      <Stack spacing={2}>
        {allResults.map((result) => (
          <SearchResultCard key={result.path} result={result} query={query} />
        ))}
      </Stack>

      {/* Infinite scroll trigger */}
      {hasNextPage && (
        <Box ref={loadMoreRef} mt={3} display="flex" justifyContent="center">
          {isFetchingNextPage ? (
            <CircularProgress size={24} />
          ) : (
            <Button onClick={() => fetchNextPage()} variant="outlined">
              Load More
            </Button>
          )}
        </Box>
      )}

      {/* End of results message */}
      {!hasNextPage && allResults.length > 0 && (
        <Box mt={3} textAlign="center">
          <Typography variant="body2" color="text.secondary">
            End of results
          </Typography>
        </Box>
      )}
    </Box>
  );
}
