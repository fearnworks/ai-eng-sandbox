import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // Data is considered fresh for 5 minutes
      staleTime: 5 * 60 * 1000,

      // Cache data is garbage collected after 10 minutes of being unused
      gcTime: 10 * 60 * 1000,

      // Retry failed requests 3 times with exponential backoff
      retry: 3,
      retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),

      // Don't refetch on window focus in development (can be annoying)
      refetchOnWindowFocus: import.meta.env.PROD,

      // Refetch when network reconnects
      refetchOnReconnect: true,

      // Throw errors instead of returning them (better error boundary integration)
      throwOnError: false,
    },
    mutations: {
      // Retry mutations once (more conservative than queries)
      retry: 1,

      // Throw errors from mutations
      throwOnError: false,
    },
  },
});
