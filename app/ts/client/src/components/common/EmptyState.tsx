import { Box, Button, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface EmptyStateProps {
  /** Icon or illustration */
  icon?: ReactNode;
  /** Primary message */
  title: string;
  /** Secondary message */
  description?: string;
  /** Call to action button */
  action?: {
    label: string;
    onClick: () => void;
  };
}

/**
 * Empty state component for displaying empty data states.
 *
 * @example
 * ```tsx
 * <EmptyState
 *   title="No agents found"
 *   description="Create your first agent to get started"
 *   action={{ label: "Create Agent", onClick: () => navigate('/create') }}
 * />
 * ```
 *
 * @example With icon
 * ```tsx
 * import { InboxIcon } from '@mui/icons-material';
 *
 * <EmptyState
 *   icon={<InboxIcon sx={{ fontSize: 64, color: 'text.secondary' }} />}
 *   title="No data available"
 * />
 * ```
 */
export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        minHeight: "300px",
        textAlign: "center",
        p: 4,
      }}
    >
      {icon && <Box sx={{ mb: 2 }}>{icon}</Box>}
      <Typography variant="h6" gutterBottom color="text.primary">
        {title}
      </Typography>
      {description && (
        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
          {description}
        </Typography>
      )}
      {action && (
        <Button variant="contained" onClick={action.onClick}>
          {action.label}
        </Button>
      )}
    </Box>
  );
}
