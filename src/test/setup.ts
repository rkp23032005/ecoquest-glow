import "@testing-library/jest-dom/vitest";

// Mock ResizeObserver for Radix UI primitives in jsdom
class ResizeObserverMock {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;
