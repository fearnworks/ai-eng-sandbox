import ClearIcon from "@mui/icons-material/Clear";
import FilterListIcon from "@mui/icons-material/FilterList";
import {
  Autocomplete,
  type AutocompleteRenderInputParams,
  alpha,
  Box,
  Button,
  Chip,
  FormControl,
  InputLabel,
  MenuItem,
  Select,
  type SelectChangeEvent,
  Stack,
  TextField,
  type TextFieldProps,
  Typography,
  useTheme,
} from "@mui/material";
import { useId } from "react";
import type { WorkbenchSearchQuery } from "../../schemas/search.schema";

interface SearchFiltersProps {
  /**
   * Current filter values
   */
  filters: Partial<Omit<WorkbenchSearchQuery, "q" | "limit" | "offset">>;
  /**
   * Callback when filters change
   */
  onFiltersChange: (filters: Partial<Omit<WorkbenchSearchQuery, "q" | "limit" | "offset">>) => void;
  /**
   * Available tags for autocomplete (optional)
   */
  availableTags?: string[];
  /**
   * Available categories for dropdown (optional)
   */
  availableCategories?: string[];
}

export function SearchFilters({
  filters,
  onFiltersChange,
  availableTags = [],
  availableCategories = [],
}: SearchFiltersProps) {
  const theme = useTheme();
  const baseId = useId();
  const categoryLabelId = `${baseId}-category-label`;
  const statusLabelId = `${baseId}-status-label`;
  const fileTypeLabelId = `${baseId}-file-type-label`;
  const tagsInputId = `${baseId}-tags`;
  const pathInputId = `${baseId}-path`;
  const categorySelectId = `${baseId}-category`;
  const statusSelectId = `${baseId}-status`;
  const fileTypeSelectId = `${baseId}-file-type`;
  const hasActiveFilters = Object.values(filters).some(Boolean);

  const handleClearFilters = () => {
    onFiltersChange({});
  };

  return (
    <Box
      sx={{
        p: 2,
        border: "1px solid",
        borderColor: "divider",
        borderRadius: 1,
        mb: 3,
        backgroundColor: theme.palette.background.paper,
        boxShadow:
          theme.palette.mode === "dark"
            ? `0 1px 3px ${alpha(theme.palette.common.black, 0.35)}`
            : `0 1px 2px ${alpha(theme.palette.primary.main, 0.12)}`,
      }}
    >
      <Stack direction="row" alignItems="center" mb={2}>
        <FilterListIcon sx={{ mr: 1, color: theme.palette.primary.main }} />
        <Typography variant="h6">Filters</Typography>
        {hasActiveFilters && (
          <Button size="small" startIcon={<ClearIcon />} onClick={handleClearFilters} sx={{ ml: "auto" }}>
            Clear All
          </Button>
        )}
      </Stack>

      <Stack spacing={2}>
        {/* Tag filter (autocomplete with chips) */}
        <Autocomplete
          multiple
          options={availableTags}
          value={filters.tag ? [filters.tag] : []}
          id={tagsInputId}
          onChange={(_, newValue) => {
            onFiltersChange({
              ...filters,
              tag: newValue[0] || undefined,
            });
          }}
          renderInput={(params: AutocompleteRenderInputParams) => (
            <TextField {...(params as TextFieldProps)} label="Tags" placeholder="Select tags" />
          )}
          renderTags={(value, getTagProps) =>
            value.map((option, index) => {
              const { key, ...tagProps } = getTagProps({ index });
              return <Chip key={key} {...tagProps} label={option} size="small" />;
            })
          }
        />

        {/* Category filter */}
        <FormControl fullWidth>
          <InputLabel id={categoryLabelId}>Category</InputLabel>
          <Select
            value={filters.category || ""}
            labelId={categoryLabelId}
            inputProps={{ id: categorySelectId }}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                category: e.target.value || undefined,
              })
            }
            label="Category"
          >
            <MenuItem value="">
              <em>All</em>
            </MenuItem>
            {availableCategories.map((cat) => (
              <MenuItem key={cat} value={cat}>
                {cat}
              </MenuItem>
            ))}
          </Select>
        </FormControl>

        {/* Status filter */}
        <FormControl fullWidth>
          <InputLabel id={statusLabelId}>Status</InputLabel>
          <Select
            value={filters.status || ""}
            labelId={statusLabelId}
            inputProps={{ id: statusSelectId }}
            onChange={(e: SelectChangeEvent) => {
              const value = e.target.value;
              onFiltersChange({
                ...filters,
                status: value ? (value as WorkbenchSearchQuery["status"]) : undefined,
              });
            }}
            label="Status"
          >
            <MenuItem value="">
              <em>All</em>
            </MenuItem>
            <MenuItem value="draft">Draft</MenuItem>
            <MenuItem value="review">Review</MenuItem>
            <MenuItem value="stable">Stable</MenuItem>
            <MenuItem value="deprecated">Deprecated</MenuItem>
            <MenuItem value="archived">Archived</MenuItem>
          </Select>
        </FormControl>

        {/* File type filter */}
        <FormControl fullWidth>
          <InputLabel id={fileTypeLabelId}>File Type</InputLabel>
          <Select
            value={filters.file_type || ""}
            labelId={fileTypeLabelId}
            inputProps={{ id: fileTypeSelectId }}
            onChange={(e) =>
              onFiltersChange({
                ...filters,
                file_type: e.target.value || undefined,
              })
            }
            label="File Type"
          >
            <MenuItem value="">
              <em>All</em>
            </MenuItem>
            <MenuItem value="md">Markdown (.md)</MenuItem>
            <MenuItem value="json">JSON (.json)</MenuItem>
            <MenuItem value="yaml">YAML (.yaml)</MenuItem>
            <MenuItem value="toml">TOML (.toml)</MenuItem>
          </Select>
        </FormControl>

        {/* Path scope */}
        <TextField
          fullWidth
          label="Path Scope"
          placeholder="e.g., .claude/references"
          id={pathInputId}
          value={filters.path || ""}
          onChange={(e) =>
            onFiltersChange({
              ...filters,
              path: e.target.value || undefined,
            })
          }
        />
      </Stack>
    </Box>
  );
}
