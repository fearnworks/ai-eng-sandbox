import { Card, CardActions, CardContent, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface DataCardProps {
  /** Card title */
  title: string;
  /** Card subtitle */
  subtitle?: string;
  /** Main content */
  children: ReactNode;
  /** Action buttons */
  actions?: ReactNode;
  /** Clickable card */
  onClick?: () => void;
  /** Elevation level */
  elevation?: number;
}

/**
 * Card component for displaying data items with optional actions.
 *
 * @example
 * ```tsx
 * <DataCard
 *   title="Agent Name"
 *   subtitle="Created 2 days ago"
 *   actions={
 *     <>
 *       <Button size="small">Edit</Button>
 *       <Button size="small" color="error">Delete</Button>
 *     </>
 *   }
 * >
 *   <Typography>Agent description...</Typography>
 * </DataCard>
 * ```
 *
 * @example Clickable card
 * ```tsx
 * <DataCard
 *   title="Dashboard"
 *   onClick={() => navigate('/dashboard')}
 *   elevation={2}
 * >
 *   <Typography>View your analytics</Typography>
 * </DataCard>
 * ```
 */
export function DataCard({ title, subtitle, children, actions, onClick, elevation = 1 }: DataCardProps) {
  return (
    <Card
      elevation={elevation}
      onClick={onClick}
      sx={{
        cursor: onClick ? "pointer" : "default",
        "&:hover": onClick
          ? {
              boxShadow: (theme) => theme.shadows[4],
            }
          : undefined,
      }}
    >
      <CardContent>
        <Typography variant="h6" component="h2" gutterBottom>
          {title}
        </Typography>
        {subtitle && (
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {subtitle}
          </Typography>
        )}
        {children}
      </CardContent>
      {actions && <CardActions>{actions}</CardActions>}
    </Card>
  );
}
