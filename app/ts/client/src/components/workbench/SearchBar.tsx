import ClearIcon from "@mui/icons-material/Clear";
import SearchIcon from "@mui/icons-material/Search";
import { Box, IconButton, InputAdornment, TextField, useTheme } from "@mui/material";
import { useNavigate } from "@tanstack/react-router";
import { type FormEvent, useState } from "react";

/**
 * SearchBar component props
 */
interface SearchBarProps {
  /**
   * Initial query value (e.g., from URL params)
   */
  initialQuery?: string;

  /**
   * Optional callback when search is submitted
   */
  onSearch?: (query: string) => void;

  /**
   * Placeholder text for input
   * @default "Search workbench files..."
   */
  placeholder?: string;
}

/**
 * Search bar component for workbench file search
 *
 * Provides a text input with search icon and clear button.
 * Navigates to /workbench/search?q=... on submit.
 *
 * @example
 * ```tsx
 * // Basic usage
 * <SearchBar />
 *
 * // With initial query from URL
 * <SearchBar initialQuery="docker" />
 *
 * // With callback
 * <SearchBar onSearch={(q) => console.log("Searching for:", q)} />
 * ```
 */
export function SearchBar({ initialQuery = "", onSearch, placeholder = "Search workbench files..." }: SearchBarProps) {
  const [query, setQuery] = useState(initialQuery);
  const navigate = useNavigate();
  const theme = useTheme();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();

    const trimmedQuery = query.trim();

    // Don't search empty query
    if (trimmedQuery.length === 0) {
      return;
    }

    // Call optional callback
    onSearch?.(trimmedQuery);

    // Navigate to search results page
    navigate({
      to: "/workbench/search",
      search: { q: trimmedQuery },
    });

    setQuery(trimmedQuery);
  };

  const handleClear = () => {
    setQuery("");
  };

  return (
    <Box component="form" onSubmit={handleSubmit} width="100%">
      <TextField
        fullWidth
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        variant="outlined"
        size="small"
        InputProps={{
          startAdornment: (
            <InputAdornment position="start">
              <SearchIcon color="primary" />
            </InputAdornment>
          ),
          endAdornment: query && (
            <InputAdornment position="end">
              <IconButton
                size="small"
                onClick={handleClear}
                edge="end"
                aria-label="Clear search"
                sx={{ color: theme.palette.text.secondary }}
              >
                <ClearIcon />
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
    </Box>
  );
}
