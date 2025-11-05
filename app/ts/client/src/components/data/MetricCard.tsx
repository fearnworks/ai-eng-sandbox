import TrendingDownIcon from "@mui/icons-material/TrendingDown";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { Box, Card, CardContent, Typography } from "@mui/material";
import type { ReactNode } from "react";

interface MetricCardProps {
  /** Metric title */
  title: string;
  /** Metric value */
  value: string | number;
  /** Optional icon */
  icon?: ReactNode;
  /** Trend indicator */
  trend?: {
    value: number;
    label: string;
    direction: "up" | "down";
  };
  /** Color theme */
  color?: "primary" | "secondary" | "success" | "error";
}

/**
 * Metric card component for displaying stats and KPIs.
 *
 * @example
 * ```tsx
 * <MetricCard
 *   title="Total Agents"
 *   value={42}
 *   color="primary"
 * />
 * ```
 *
 * @example With trend
 * ```tsx
 * <MetricCard
 *   title="Active Users"
 *   value="1,234"
 *   trend={{ value: 12, label: 'vs last month', direction: 'up' }}
 *   color="success"
 * />
 * ```
 *
 * @example With icon
 * ```tsx
 * import { PeopleIcon } from '@mui/icons-material';
 *
 * <MetricCard
 *   title="Team Size"
 *   value={8}
 *   icon={<PeopleIcon />}
 * />
 * ```
 */
export function MetricCard({ title, value, icon, trend, color = "primary" }: MetricCardProps) {
  return (
    <Card>
      <CardContent>
        <Box sx={{ display: "flex", justifyContent: "space-between", mb: 2 }}>
          <Typography variant="body2" color="text.secondary">
            {title}
          </Typography>
          {icon && (
            <Box
              sx={{
                color: `${color}.main`,
                display: "flex",
                alignItems: "center",
              }}
            >
              {icon}
            </Box>
          )}
        </Box>

        <Typography variant="h3" component="div" color={`${color}.main`}>
          {value}
        </Typography>

        {trend && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 0.5,
              mt: 1,
            }}
          >
            {trend.direction === "up" ? (
              <TrendingUpIcon fontSize="small" sx={{ color: "success.main" }} />
            ) : (
              <TrendingDownIcon fontSize="small" sx={{ color: "error.main" }} />
            )}
            <Typography
              variant="body2"
              sx={{
                color: trend.direction === "up" ? "success.main" : "error.main",
              }}
            >
              {trend.value > 0 ? "+" : ""}
              {trend.value}%
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {trend.label}
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}
