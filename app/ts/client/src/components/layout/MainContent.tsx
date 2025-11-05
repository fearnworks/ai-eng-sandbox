import type { Breakpoint } from "@mui/material";
import { Container } from "@mui/material";
import type { ReactNode } from "react";

interface MainContentProps {
  children: ReactNode;
  /** Max width breakpoint */
  maxWidth?: Breakpoint | false;
  /** Remove padding */
  disablePadding?: boolean;
}

/**
 * Main content wrapper with consistent spacing and max width.
 *
 * @example
 * ```tsx
 * <MainContent maxWidth="lg">
 *   <PageHeader title="Dashboard" />
 *   <PageContent />
 * </MainContent>
 * ```
 *
 * @example Full width content
 * ```tsx
 * <MainContent maxWidth={false} disablePadding>
 *   <FullWidthComponent />
 * </MainContent>
 * ```
 */
export function MainContent({ children, maxWidth = "lg", disablePadding = false }: MainContentProps) {
  return (
    <Container
      maxWidth={maxWidth}
      disableGutters={disablePadding}
      sx={{
        py: disablePadding ? 0 : 3,
        px: disablePadding ? 0 : { xs: 2, sm: 3 },
      }}
    >
      {children}
    </Container>
  );
}
