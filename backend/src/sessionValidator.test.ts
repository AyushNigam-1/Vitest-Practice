import { isSessionValid } from "./sessionValidator";
import { afterEach, describe, expect, it, vi } from "vitest";

describe("isSessionValid", () => {
    afterEach(() => {
        vi.useRealTimers();
        vi.unstubAllEnvs();
    });

    it("returns true just before default 60s expiry", () => {
        vi.useFakeTimers();
        const now = 100_000;
        vi.setSystemTime(now);

        expect(
            isSessionValid({ createdAt: now - 59_999, role: "user", userId: "100" })
        ).toBe(true);
    });

    it("returns false at exact 60s boundary", () => {
        vi.useFakeTimers();
        const now = 100_000;
        vi.setSystemTime(now);

        expect(
            isSessionValid({ createdAt: now - 60_000, role: "user", userId: "100" })
        ).toBe(false);
    });

    it("respects custom SESSION_TTL_MS env var", () => {
        vi.useFakeTimers();
        const now = 100_000;
        vi.setSystemTime(now);
        vi.stubEnv("SESSION_TTL_MS", "5000");

        expect(
            isSessionValid({ createdAt: now - 4_999, role: "user", userId: "100" })
        ).toBe(true);

        expect(
            isSessionValid({ createdAt: now - 5_000, role: "user", userId: "100" })
        ).toBe(false);
    });

    it("throws when SESSION_TTL_MS is invalid", () => {
        vi.stubEnv("SESSION_TTL_MS", "ab");

        expect(() =>
            isSessionValid({ createdAt: 499, role: "user", userId: "100" })
        ).toThrow("Invalid SESSION_TTL_MS");
    });
});