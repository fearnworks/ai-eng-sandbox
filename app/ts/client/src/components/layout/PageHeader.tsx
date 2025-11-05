import { Box, Breadcrumbs, Link, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface Breadcrumb {
  label: string;
  href?: string;
}

interface PageHeaderProps {
  /** Page title */
  title: string;
  /** Optional subtitle */
  subtitle?: string;
  /** Breadcrumb navigation */
  breadcrumbs?: Breadcrumb[];
  /** Action buttons on right side */
  actions?: ReactNode;
}

/**
 * Page header component with title, subtitle, breadcrumbs, and actions.
 *
 * @example
 * ```tsx
 * <PageHeader
 *   title="Agents"
 *   subtitle="Manage your AI agents"
 *   breadcrumbs={[
 *     { label: 'Home', href: '/' },
 *     { label: 'Agents' }
 *   ]}
 *   actions={
 *     <Button variant="contained">Create Agent</Button>
 *   }
 * />
 * ```
 */
export function PageHeader({ title, subtitle, breadcrumbs, actions }: PageHeaderProps) {
  return (
    <Box
      sx={{
        mb: 4,
      }}
    >
      {breadcrumbs && breadcrumbs.length > 0 && (
        <Breadcrumbs sx={{ mb: 1 }}>
          {breadcrumbs.map((crumb, index) => {
            const isLast = index === breadcrumbs.length - 1;
            const crumbKey = `${crumb.href ?? "no-link"}-${crumb.label}`;
            return isLast || !crumb.href ? (
              <Typography key={crumbKey} color="text.primary">
                {crumb.label}
              </Typography>
            ) : (
              <Link key={crumbKey} href={crumb.href} underline="hover" color="inherit">
                {crumb.label}
              </Link>
            );
          })}
        </Breadcrumbs>
      )}

      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          alignItems: { xs: "flex-start", sm: "center" },
          justifyContent: "space-between",
          gap: 2,
        }}
      >
        <Box>
          <Typography variant="h4" component="h1" gutterBottom={!!subtitle}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body1" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Box>

        {actions && (
          <Box
            sx={{
              display: "flex",
              gap: 1,
              flexShrink: 0,
            }}
          >
            {actions}
          </Box>
        )}
      </Box>
    </Box>
  );
}
