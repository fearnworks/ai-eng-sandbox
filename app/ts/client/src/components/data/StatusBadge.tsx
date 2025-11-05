import type { ChipProps } from "@mui/material";
import { Chip } from "@mui/material";
import type { ReactNode } from "react";

type Status = "success" | "error" | "warning" | "info" | "default";

interface StatusBadgeProps {
  /** Status type */
  status: Status;
  /** Label text */
  label: string;
  /** Size variant */
  size?: ChipProps["size"];
  /** Icon */
  icon?: ReactNode;
}

const statusColors: Record<Status, ChipProps["color"]> = {
  success: "success",
  error: "error",
  warning: "warning",
  info: "info",
  default: "default",
};

/**
 * Status badge component for displaying status indicators.
 *
 * @example
 * ```tsx
 * <StatusBadge status="success" label="Active" />
 * <StatusBadge status="error" label="Failed" />
 * <StatusBadge status="warning" label="Pending" />
 * ```
 *
 * @example With icon
 * ```tsx
 * import { CheckCircleIcon } from '@mui/icons-material';
 *
 * <StatusBadge
 *   status="success"
 *   label="Completed"
 *   icon={<CheckCircleIcon />}
 * />
 * ```
 */
export function StatusBadge({ status, label, size = "small", icon }: StatusBadgeProps) {
  return (
    <Chip label={label} color={statusColors[status] || "default"} size={size} {...(icon && { icon: <>{icon}</> })} />
  );
}
