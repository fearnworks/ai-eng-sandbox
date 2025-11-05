import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Options for useResizableWidth hook
 */
export interface UseResizableWidthOptions {
  /**
   * Default width in pixels
   * @default 300
   */
  defaultWidth?: number;

  /**
   * Minimum width in pixels
   * @default 200
   */
  minWidth?: number;

  /**
   * Maximum width in pixels
   * @default 600
   */
  maxWidth?: number;

  /**
   * localStorage key for persistence
   * @default 'resizable-width'
   */
  storageKey?: string;
}

/**
 * Return type for useResizableWidth hook
 */
export interface UseResizableWidthReturn {
  /**
   * Current width in pixels
   */
  width: number;

  /**
   * Handler for mousedown event on resize handle
   */
  handleMouseDown: (e: React.MouseEvent) => void;

  /**
   * Whether currently resizing
   */
  isResizing: boolean;
}

/**
 * Custom hook for resizable width with localStorage persistence
 *
 * Provides drag-based resize functionality with width constraints and
 * automatic persistence to localStorage. Handles mouse events for smooth
 * dragging experience.
 *
 * @param options - Configuration options
 * @returns Width state and resize handlers
 *
 * @example
 * ```tsx
 * const { width, handleMouseDown, isResizing } = useResizableWidth({
 *   defaultWidth: 300,
 *   minWidth: 200,
 *   maxWidth: 600,
 *   storageKey: 'sidebar-width'
 * });
 * ```
 */
export function useResizableWidth(options: UseResizableWidthOptions = {}): UseResizableWidthReturn {
  const { defaultWidth = 300, minWidth = 200, maxWidth = 600, storageKey = "resizable-width" } = options;

  // Initialize width from localStorage or use default
  const [width, setWidth] = useState<number>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = Number.parseInt(stored, 10);
        // Validate stored value
        if (!Number.isNaN(parsed) && parsed >= minWidth && parsed <= maxWidth) {
          return parsed;
        }
      }
    } catch {
      // Failed to read from localStorage, use default
    }
    return defaultWidth;
  });

  const [isResizing, setIsResizing] = useState(false);
  const startXRef = useRef(0);
  const startWidthRef = useRef(0);

  // Handle mouse move during resize
  const handleMouseMove = useCallback(
    (e: MouseEvent) => {
      if (!isResizing) return;

      const delta = e.clientX - startXRef.current;
      const newWidth = startWidthRef.current + delta;

      // Constrain to min/max bounds
      const constrainedWidth = Math.max(minWidth, Math.min(maxWidth, newWidth));
      setWidth(constrainedWidth);
    },
    [isResizing, minWidth, maxWidth],
  );

  // Handle mouse up to end resize
  const handleMouseUp = useCallback(() => {
    setIsResizing(false);
    document.body.style.cursor = "";
    document.body.style.userSelect = "";
  }, []);

  // Set up and clean up global mouse event listeners
  useEffect(() => {
    if (isResizing) {
      document.addEventListener("mousemove", handleMouseMove);
      document.addEventListener("mouseup", handleMouseUp);

      // Prevent text selection during drag
      document.body.style.cursor = "col-resize";
      document.body.style.userSelect = "none";

      return () => {
        document.removeEventListener("mousemove", handleMouseMove);
        document.removeEventListener("mouseup", handleMouseUp);
      };
    }
  }, [isResizing, handleMouseMove, handleMouseUp]);

  // Persist width to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, width.toString());
    } catch {
      // Failed to save to localStorage, silently ignore
    }
  }, [width, storageKey]);

  // Handle mouse down on resize handle
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      startXRef.current = e.clientX;
      startWidthRef.current = width;
      setIsResizing(true);
    },
    [width],
  );

  return {
    width,
    handleMouseDown,
    isResizing,
  };
}
