import { Paper, Skeleton, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";
import type { ReactNode } from "react";
import { EmptyState } from "../common/EmptyState";

export interface Column<T> {
  id: keyof T;
  label: string;
  align?: "left" | "center" | "right";
  format?: (value: unknown) => string | ReactNode;
}

interface DataTableProps<T> {
  /** Column definitions */
  columns: Column<T>[];
  /** Row data */
  rows: T[];
  /** Loading state */
  loading?: boolean;
  /** Empty state message */
  emptyMessage?: string;
  /** Row click handler */
  onRowClick?: (row: T) => void;
}

/**
 * Generic data table component with loading and empty states.
 *
 * @example
 * ```tsx
 * interface Agent {
 *   id: string;
 *   name: string;
 *   status: string;
 *   createdAt: Date;
 * }
 *
 * const columns: Column<Agent>[] = [
 *   { id: 'name', label: 'Name' },
 *   { id: 'status', label: 'Status', align: 'center' },
 *   {
 *     id: 'createdAt',
 *     label: 'Created',
 *     format: (value) => new Date(value as Date).toLocaleDateString()
 *   }
 * ];
 *
 * <DataTable
 *   columns={columns}
 *   rows={agents}
 *   loading={isLoading}
 *   emptyMessage="No agents found"
 *   onRowClick={(agent) => navigate(`/agents/${agent.id}`)}
 * />
 * ```
 */
const SKELETON_ROW_KEYS = ["a", "b", "c", "d", "e"];

export function DataTable<T extends { id: string | number }>({
  columns,
  rows,
  loading = false,
  emptyMessage = "No data available",
  onRowClick,
}: DataTableProps<T>) {
  // Loading state
  if (loading) {
    return (
      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              {columns.map((column) => (
                <TableCell key={String(column.id)} align={column.align || "left"}>
                  {column.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {SKELETON_ROW_KEYS.map((rowKey) => (
              <TableRow key={`loading-row-${rowKey}`}>
                {columns.map((column) => (
                  <TableCell key={`loading-cell-${rowKey}-${String(column.id)}`}>
                    <Skeleton variant="text" />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  }

  // Empty state
  if (rows.length === 0) {
    return (
      <Paper>
        <EmptyState title={emptyMessage} />
      </Paper>
    );
  }

  // Data table
  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            {columns.map((column) => (
              <TableCell key={String(column.id)} align={column.align || "left"}>
                {column.label}
              </TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.map((row) => (
            <TableRow
              key={row.id}
              hover={!!onRowClick}
              onClick={() => onRowClick?.(row)}
              sx={{
                cursor: onRowClick ? "pointer" : "default",
              }}
            >
              {columns.map((column) => {
                const value = row[column.id];
                return (
                  <TableCell key={String(column.id)} align={column.align || "left"}>
                    {column.format ? column.format(value) : String(value)}
                  </TableCell>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}
