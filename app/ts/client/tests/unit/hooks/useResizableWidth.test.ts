import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { useResizableWidth } from "@/hooks/useResizableWidth";

describe("useResizableWidth", () => {
  let localStorageMock: { [key: string]: string };

  beforeEach(() => {
    // Mock localStorage
    localStorageMock = {};

    global.localStorage = {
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
    };
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  test("returns defaultWidth initially when no localStorage", () => {
    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 350,
        storageKey: "test-width",
      })
    );

    expect(result.current.width).toBe(350);
    expect(result.current.isResizing).toBe(false);
  });

  test("reads width from localStorage if present", () => {
    localStorageMock["test-width"] = "400";

    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
        storageKey: "test-width",
      })
    );

    expect(result.current.width).toBe(400);
  });

  test("uses defaultWidth if localStorage value is invalid", () => {
    localStorageMock["test-width"] = "invalid";

    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
        storageKey: "test-width",
      })
    );

    expect(result.current.width).toBe(300);
  });

  test("uses defaultWidth if localStorage value is below minWidth", () => {
    localStorageMock["test-width"] = "100"; // Below min of 200

    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
        minWidth: 200,
        storageKey: "test-width",
      })
    );

    expect(result.current.width).toBe(300);
  });

  test("uses defaultWidth if localStorage value is above maxWidth", () => {
    localStorageMock["test-width"] = "700"; // Above max of 600

    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
        maxWidth: 600,
        storageKey: "test-width",
      })
    );

    expect(result.current.width).toBe(300);
  });

  test("sets isResizing=true on handleMouseDown", () => {
    const { result } = renderHook(() => useResizableWidth());

    const mockEvent = {
      preventDefault: vi.fn(),
      clientX: 100,
    } as unknown as React.MouseEvent;

    act(() => {
      result.current.handleMouseDown(mockEvent);
    });

    expect(result.current.isResizing).toBe(true);
    expect(mockEvent.preventDefault).toHaveBeenCalled();
  });

  test("updates width on mousemove during resize", () => {
    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
      })
    );

    // Start resize
    const mouseDownEvent = {
      preventDefault: vi.fn(),
      clientX: 300,
    } as unknown as React.MouseEvent;

    act(() => {
      result.current.handleMouseDown(mouseDownEvent);
    });

    // Simulate mousemove
    const mouseMoveEvent = new MouseEvent("mousemove", {
      clientX: 350, // Move 50px to the right
    });

    act(() => {
      document.dispatchEvent(mouseMoveEvent);
    });

    expect(result.current.width).toBe(350);
  });

  test("constrains width to minWidth", () => {
    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
        minWidth: 200,
      })
    );

    // Start resize at clientX 300
    act(() => {
      result.current.handleMouseDown({
        preventDefault: vi.fn(),
        clientX: 300,
      } as unknown as React.MouseEvent);
    });

    // Try to move to 100px (below minimum)
    act(() => {
      document.dispatchEvent(new MouseEvent("mousemove", { clientX: 200 }));
    });

    expect(result.current.width).toBe(200); // Constrained to min
  });

  test("constrains width to maxWidth", () => {
    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
        maxWidth: 600,
      })
    );

    // Start resize at clientX 300
    act(() => {
      result.current.handleMouseDown({
        preventDefault: vi.fn(),
        clientX: 300,
      } as unknown as React.MouseEvent);
    });

    // Try to move to 1000px (above maximum)
    act(() => {
      document.dispatchEvent(new MouseEvent("mousemove", { clientX: 1000 }));
    });

    expect(result.current.width).toBe(600); // Constrained to max
  });

  test("sets isResizing=false on mouseup", () => {
    const { result } = renderHook(() => useResizableWidth());

    // Start resize
    act(() => {
      result.current.handleMouseDown({
        preventDefault: vi.fn(),
        clientX: 300,
      } as unknown as React.MouseEvent);
    });

    expect(result.current.isResizing).toBe(true);

    // End resize
    act(() => {
      document.dispatchEvent(new MouseEvent("mouseup"));
    });

    expect(result.current.isResizing).toBe(false);
  });

  test("saves width to localStorage", () => {
    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
        storageKey: "test-width",
      })
    );

    // Start and perform resize
    act(() => {
      result.current.handleMouseDown({
        preventDefault: vi.fn(),
        clientX: 300,
      } as unknown as React.MouseEvent);
    });

    act(() => {
      document.dispatchEvent(new MouseEvent("mousemove", { clientX: 400 }));
    });

    // Width should be saved to localStorage
    expect(localStorageMock["test-width"]).toBe("400");
  });

  test("cleans up event listeners on unmount", () => {
    const removeEventListenerSpy = vi.spyOn(document, "removeEventListener");

    const { result, unmount } = renderHook(() => useResizableWidth());

    // Start resize to add listeners
    act(() => {
      result.current.handleMouseDown({
        preventDefault: vi.fn(),
        clientX: 300,
      } as unknown as React.MouseEvent);
    });

    unmount();

    expect(removeEventListenerSpy).toHaveBeenCalledWith("mousemove", expect.any(Function));
    expect(removeEventListenerSpy).toHaveBeenCalledWith("mouseup", expect.any(Function));
  });

  test("uses default storageKey when not provided", () => {
    const { result } = renderHook(() =>
      useResizableWidth({
        defaultWidth: 300,
      })
    );

    // Trigger a width change
    act(() => {
      result.current.handleMouseDown({
        preventDefault: vi.fn(),
        clientX: 300,
      } as unknown as React.MouseEvent);
    });

    act(() => {
      document.dispatchEvent(new MouseEvent("mousemove", { clientX: 350 }));
    });

    expect(localStorageMock["resizable-width"]).toBe("350");
  });
});
