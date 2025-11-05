import { type RenderHookOptions, type RenderOptions, render, renderHook } from "@testing-library/react";
import type { ReactElement } from "react";
import { TestProviders } from "./testProviders";

/**
 * Custom render function that wraps components with providers
 */
function customRender(ui: ReactElement, options?: Omit<RenderOptions, "wrapper">) {
  return render(ui, { wrapper: TestProviders, ...options });
}

/**
 * Custom renderHook function that wraps hooks with providers
 */
function customRenderHook<Result, Props>(
  hook: (initialProps: Props) => Result,
  options?: Omit<RenderHookOptions<Props>, "wrapper">,
) {
  return renderHook(hook, { wrapper: TestProviders, ...options });
}

// Re-export everything from Testing Library
export * from "@testing-library/react";

// Export custom render and renderHook
export { customRender as render, customRenderHook as renderHook };
