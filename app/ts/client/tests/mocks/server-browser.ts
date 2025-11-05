import { setupWorker } from "msw/browser";
import { handlers } from "./handlers";

/**
 * MSW browser worker for API mocking in browser context
 * Used by browser mode tests to intercept fetch requests via service worker
 */
export const worker = setupWorker(...handlers);
