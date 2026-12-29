import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("ThemeAndEnvBanner", () => {
    const { mockGenerateTokenId } = vi.hoisted(() => ({
        mockGenerateTokenId: vi.fn(() => "fixed-id")
    }))

    vi.mock("./cryptoHelper", () => ({
        generateTokenId: mockGenerateTokenId
    }))

    beforeEach(() => {
        vi.resetModules();
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("Valid config with defaults", async () => {
        vi.stubEnv("JWT_SECRET", "super_secret_test_key_12345")
        const { env } = await import("./env");

        expect(env.PORT).toBe(3000)
        expect(env.LOG_LEVEL).toBe("info")
        expect(env.NODE_ENV).toBe("test")
    });

    it("Custom overrides + type coercion", async () => {
        vi.stubEnv("JWT_SECRET", "super_secret_test_key_12345")
        vi.stubEnv("PORT", "8080")
        vi.stubEnv("LOG_LEVEL", "warn")
        vi.stubEnv("NODE_ENV", "production")

        const { env } = await import("./env");
        expect(env.LOG_LEVEL).toBe("warn")
        expect(env.NODE_ENV).toBe("production")
        expect(env.PORT).toBe(8080)
        expect(env.JWT_SECRET).toBe("super_secret_test_key_12345")
    });

    it("Missing required secret:", async () => {
        vi.stubEnv("JWT_SECRET", undefined)

        vi.stubEnv("PORT", "8080")
        vi.stubEnv("LOG_LEVEL", "warn")
        vi.stubEnv("NODE_ENV", "test")
        await expect(import("./env")).rejects.toThrow(/Invalid environment variables/i);
    });

    it("Missing required secret:", async () => {
        vi.stubEnv("PORT", "8080")
        vi.stubEnv("LOG_LEVEL", "warn")
        vi.stubEnv("NODE_ENV", "test")

        await expect(import("./env")).rejects.toThrow(/Invalid environment variables/i);
    });

});