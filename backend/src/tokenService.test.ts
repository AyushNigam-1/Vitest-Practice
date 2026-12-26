import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { mockGenerateTokenId } = vi.hoisted(() => ({
    mockGenerateTokenId: vi.fn(() => "fixed-token-id"),
}));

vi.mock("./cryptoHelper", () => ({
    generateTokenId: mockGenerateTokenId,
}));

const loadModules = async (secret = "super_secret_test_key_12345") => {
    vi.resetModules();
    vi.stubEnv("JWT_SECRET", secret);
    const tokenService = await import("./tokenService");
    const { logger } = await import("./logger");
    return { ...tokenService, logger };
};

describe("tokenService", () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        vi.unstubAllEnvs();
    });

    it("Deterministic token signing + audit log", async () => {
        const { signToken, logger } = await loadModules();
        const loggerSpy = vi.spyOn(logger, "info").mockImplementation(() => { });

        const token = signToken("user-42");

        expect(token).toMatch(/^fixed-token-id\.user-42\./);
        expect(loggerSpy).toHaveBeenCalledWith("token.signed", {
            userId: "user-42",
            tokenId: "fixed-token-id",
        });
    });

    it("Valid token verification", async () => {
        const { signToken, verifyToken } = await loadModules();

        const token = signToken("user-42");
        expect(verifyToken(token)).toStrictEqual({ valid: true, userId: "user-42" });
    });

    it("Tampered signature rejection + warning log", async () => {
        const { verifyToken, logger } = await loadModules();
        const loggerSpy = vi.spyOn(logger, "warn").mockImplementation(() => { });

        const verify = verifyToken("id.user-42.bad_sig");

        expect(verify).toStrictEqual({ valid: false });
        expect(loggerSpy).toHaveBeenCalledWith("token.invalid_signature", {
            userId: "user-42",
        });
    });

    it("Secret rotation invalidates old tokens", async () => {
        const { signToken } = await loadModules("secret_key_A_at_least_16_chars");
        const oldToken = signToken("user-42");

        const { verifyToken } = await loadModules("secret_key_B_at_least_16_chars");
        expect(verifyToken(oldToken)).toStrictEqual({ valid: false });
    });
});