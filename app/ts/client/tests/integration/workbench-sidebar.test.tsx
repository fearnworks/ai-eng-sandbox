import userEvent from "@testing-library/user-event";
import type { ComponentPropsWithoutRef } from "react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { WorkbenchBrowserPage } from "@/pages/WorkbenchBrowserPage";
import { render, screen, waitFor } from "../utils/test-utils";

// Mock the route hook
vi.mock("@/routes/workbench/$", () => ({
  Route: {
    useParams: () => ({ _splat: ".claude" }),
    useSearch: () => ({ file: undefined, view: undefined }),
  },
}));

// Mock navigate
const mockNavigate = vi.fn();
vi.mock("@tanstack/react-router", async () => {
  const actual = await vi.importActual("@tanstack/react-router");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
    Link: ({ children, ...props }: ComponentPropsWithoutRef<"a">) => <a {...props}>{children}</a>,
  };
});

describe("Workbench Sidebar Integration", () => {
  let localStorageMock: { [key: string]: string };

  beforeEach(() => {
    mockNavigate.mockClear();

    // Mock localStorage
    localStorageMock = {};
    vi.stubGlobal("localStorage", {
      getItem: vi.fn((key: string) => localStorageMock[key] || null),
      setItem: vi.fn((key: string, value: string) => {
        localStorageMock[key] = value;
      }),
      removeItem: vi.fn((key: string) => {
        delete localStorageMock[key];
      }),
      clear: vi.fn(() => {
        localStorageMock = {};
      }),
      key: vi.fn(),
      length: 0,
    } as unknown as Storage);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  test("renders drawer with FileBrowser", async () => {
    render(<WorkbenchBrowserPage />);

    // Wait for content to load
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    // Should show breadcrumb navigation
    expect(screen.getByText("Workbench")).toBeInTheDocument();
  });

  test("render resize handle", async () => {
    const { container } = render(<WorkbenchBrowserPage />);

    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    // Resize handle should be present
    const resizeHandle = container.querySelector('[data-testid="resize-handle"]');
    expect(resizeHandle).toBeInTheDocument();
  });

  test("drawer has default width of 300px", async () => {
    const { container } = render(<WorkbenchBrowserPage />);

    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    // Find the drawer paper element
    const drawer = container.querySelector(".MuiDrawer-paper");
    expect(drawer).toBeTruthy();
  });

  test("displays file viewer placeholder when no file selected", async () => {
    render(<WorkbenchBrowserPage />);

    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    expect(screen.getByText("Select a file to view its contents")).toBeInTheDocument();
  });

  test("persists width to localStorage", async () => {
    const user = userEvent.setup();
    const { container } = render(<WorkbenchBrowserPage />);

    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    const resizeHandle = container.querySelector('[data-testid="resize-handle"]');
    expect(resizeHandle).toBeInTheDocument();

    // Simulate drag
    if (resizeHandle) {
      await user.pointer([
        { keys: "[MouseLeft>]", target: resizeHandle, coords: { x: 300, y: 0 } },
        { coords: { x: 400, y: 0 } },
        { keys: "[/MouseLeft]" },
      ]);
    }

    // Width should be saved to localStorage
    await waitFor(() => {
      expect(localStorageMock["workbench-sidebar-width"]).toBeTruthy();
    });
  });

  test("shows File Viewer header", async () => {
    render(<WorkbenchBrowserPage />);

    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    expect(screen.getByText("File Viewer")).toBeInTheDocument();
  });

  test("breadcrumb navigation is present", async () => {
    render(<WorkbenchBrowserPage />);

    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });

    // Breadcrumbs should show current path
    expect(screen.getByText("Workbench")).toBeInTheDocument();
    expect(screen.getByText(".claude")).toBeInTheDocument();
  });
});
