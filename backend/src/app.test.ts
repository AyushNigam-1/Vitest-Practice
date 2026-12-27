import request from "supertest"
import { describe, expect, it, vi } from "vitest";
import { createApp } from "./app";
import { signToken } from "./tokenService";
import { logger } from "./logger";

describe("App Test", () => {

    it("Health route returns 200", async () => {
        const app = createApp()
        const res = await request(app).get("/health")

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ status: "ok" });
    });

    it("Get /me return 401 when unauthorized", async () => {
        const loggerSpy = vi.spyOn(logger, "warn").mockImplementation(() => { });

        const app = createApp()
        const res = await request(app).get("/me")

        expect(res.status).toBe(401);
        expect(res.body).toEqual({ error: "Missing token" });
        expect(loggerSpy).toHaveBeenCalledWith("auth.missing_header", { path: "/me" })
    });

    it("Get /me return 401 with invalid authorization header", async () => {
        const app = createApp()
        const res = await request(app).get("/me").set("Authorization", `Bearer invalid-header`);

        expect(res.status).toBe(401);
        expect(res.body).toEqual({ error: "Invalid token" });
    });

    it("Get /me return 200 with valid authorization header", async () => {
        const token = signToken("user-99")
        const app = createApp()
        const res = await request(app).get("/me").set("Authorization", `Bearer ${token}`);

        expect(res.status).toBe(200);
        expect(res.body).toEqual({ userId: "user-99" });
    });

});