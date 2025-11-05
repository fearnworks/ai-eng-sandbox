import { describe, expect, test } from "vitest";
import { createAppTheme, theme } from "@/theme";

describe("createAppTheme", () => {
  test("creates light mode palette with expected tokens", () => {
    const lightTheme = createAppTheme("light");

    expect(lightTheme.palette.mode).toBe("light");
    expect(lightTheme.palette.primary.main).toBe("#1976d2");
    expect(lightTheme.palette.primary.contrastText).toBe("#ffffff");
    expect(lightTheme.palette.background.default).toBe("#f5f7fb");
    expect(lightTheme.typography.h1?.fontSize).toBe("2.5rem");
    expect(lightTheme.typography.button?.textTransform).toBe("none");
    expect(lightTheme.spacing(2)).toBe("16px");
    expect(lightTheme.components?.MuiButton?.defaultProps?.disableElevation).toBe(true);
  });

  test("creates dark mode palette with hacker aesthetic colors", () => {
    const darkTheme = createAppTheme("dark");

    expect(darkTheme.palette.mode).toBe("dark");
    expect(darkTheme.palette.primary.main).toBe("#00d4ff");
    expect(darkTheme.palette.primary.contrastText).toBe("#e1e8f0");
    expect(darkTheme.palette.background.default).toBe("#0a0e1a");
    expect(darkTheme.palette.text.primary).toBe("#e1e8f0");
    expect(darkTheme.components?.MuiButton?.styleOverrides?.containedPrimary).toMatchObject({
      color: "#0d1117",
      fontWeight: 600,
    });
    expect(darkTheme.components?.MuiAppBar?.styleOverrides?.root).toMatchObject({
      backgroundColor: "#0d1117",
    });
  });
});

describe("default theme export", () => {
  test("exports light theme for backwards compatibility", () => {
    expect(theme.palette.mode).toBe("light");
    expect(theme.palette.primary.main).toBe("#1976d2");
    expect(theme.components?.MuiCard?.styleOverrides?.root).toBeDefined();
  });

  test("applies shared spacing and shape tokens", () => {
    expect(theme.spacing(1)).toBe("8px");
    expect(theme.shape.borderRadius).toBe(8);
  });
});
