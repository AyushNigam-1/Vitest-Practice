import { afterEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useDebounce } from "./useDebounce";

describe("useDebounce", () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("updates the debounced value only after the delay elapses", () => {
        vi.useFakeTimers();

        const { result, rerender } = renderHook(
            ({ value, delay }) => useDebounce(value, delay),
            { initialProps: { value: "react", delay: 500 } }
        );

        expect(result.current).toBe("react");

        rerender({ value: "vitest", delay: 500 });

        act(() => {
            vi.advanceTimersByTime(499);
        });
        expect(result.current).toBe("react");

        act(() => {
            vi.advanceTimersByTime(1);
        });
        expect(result.current).toBe("vitest");
    });

    it("clears the pending timeout on unmount", () => {
        vi.useFakeTimers();
        const clearTimeoutSpy = vi.spyOn(globalThis, "clearTimeout");

        const { result, rerender, unmount } = renderHook(
            ({ value, delay }) => useDebounce(value, delay),
            { initialProps: { value: "initial", delay: 500 } }
        );

        rerender({ value: "updated", delay: 500 });
        unmount();

        expect(clearTimeoutSpy).toHaveBeenCalled();

        act(() => {
            vi.advanceTimersByTime(500);
        });
        expect(result.current).toBe("initial");
    });
});