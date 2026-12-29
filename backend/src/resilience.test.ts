import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createSession, isSessionValid, withRetry } from "./resilience";
import { logger } from "./logger";

describe("resilience", () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.advanceTimersByTime
    });

    afterEach(() => {
        vi.useRealTimers();
        vi.restoreAllMocks();
    });

    it("Session expiry boundary (vi.setSystemTime)", () => {
        vi.setSystemTime(new Date("2026-01-01T10:00:00Z"));

        const session = createSession("user-1", 60);

        vi.advanceTimersByTime(59_999);
        expect(isSessionValid(session)).toBe(true);

        vi.advanceTimersByTime(1);
        expect(isSessionValid(session)).toBe(false);
    });

    it("Retry succeeds on the 3rd attempt with exponential backoff", async () => {
        const operation = vi
            .fn<() => Promise<string>>()
            .mockRejectedValueOnce(new Error("fail 1"))
            .mockRejectedValueOnce(new Error("fail 2"))
            .mockResolvedValueOnce("ok");

        const loggerSpy = vi.spyOn(logger, "warn").mockImplementation(() => { });
        const promise = withRetry(operation, { maxAttempts: 3, baseDelayMs: 100 });

        expect(operation).toHaveBeenCalledTimes(1);

        await vi.advanceTimersByTimeAsync(99);
        expect(operation).toHaveBeenCalledTimes(1);

        await vi.advanceTimersByTimeAsync(1);
        expect(operation).toHaveBeenCalledTimes(2);

        await vi.advanceTimersByTimeAsync(199);
        expect(operation).toHaveBeenCalledTimes(2);

        await vi.advanceTimersByTimeAsync(1);
        expect(operation).toHaveBeenCalledTimes(3);

        await expect(promise).resolves.toBe("ok");
        expect(loggerSpy).toHaveBeenCalledTimes(2);
        expect(loggerSpy).toHaveBeenNthCalledWith(1, "operation.retrying", {
            attempt: 1,
            delayMs: 100,
        });
        expect(loggerSpy).toHaveBeenNthCalledWith(2, "operation.retrying", {
            attempt: 2,
            delayMs: 200,
        });
    });

    it("Retry exhausts all attempts and rejects", async () => {
        const operation = vi
            .fn<() => Promise<string>>()
            .mockRejectedValue(new Error("DB down"));
        vi.spyOn(logger, "warn").mockImplementation(() => { });

        const promise = withRetry(operation, { maxAttempts: 3, baseDelayMs: 100 });
        const assertion = expect(promise).rejects.toThrow("DB down");

        await vi.advanceTimersByTimeAsync(300);
        await assertion;

        expect(operation).toHaveBeenCalledTimes(3);
    });
});