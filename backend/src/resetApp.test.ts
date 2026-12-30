import request from "supertest";
import { describe, expect, it } from "vitest";
import { createResetApp } from "./resetApp"

describe("POST /reset-password", () => {

    it("allows requests under the rate limit", async () => {
        const app = createResetApp(2);
        const res1 = await request(app)
            .post("/reset-password")
            .send({ email: "ayush@test.com" });

        expect(res1.status).toBe(200);
        expect(res1.body.remaining).toBe(1);

        const res2 = await request(app)
            .post("/reset-password")
            .send({ email: "ayush@test.com" });

        expect(res2.status).toBe(200);
        expect(res2.body.remaining).toBe(0);
    });

    it("returns 400 when email is missing", async () => {
        const app = createResetApp(2);
        const res = await request(app)
            .post("/reset-password")
            .send({});

        expect(res.status).toBe(400);
        expect(res.body).toEqual({ error: "Email is required" });
    });

    it("returns 429 once the rate limit is exceeded", async () => {
        const app = createResetApp(2);

        const res1 = await request(app)
            .post("/reset-password")
            .send({ email: "ayush@test.com" });
        expect(res1.status).toBe(200);
        expect(res1.body.remaining).toBe(1);

        const res2 = await request(app)
            .post("/reset-password")
            .send({ email: "ayush@test.com" });
        expect(res2.status).toBe(200);
        expect(res2.body.remaining).toBe(0);

        const res3 = await request(app)
            .post("/reset-password")
            .send({ email: "ayush@test.com" });
        expect(res3.status).toBe(429);
        expect(res3.body).toEqual({ error: "Too many requests" });
    });

    it("all tests are seperated by email", async () => {
        const app = createResetApp(2);

        const res1 = await request(app)
            .post("/reset-password")
            .send({ email: "ayush@test.com" });
        expect(res1.status).toBe(200);
        expect(res1.body.remaining).toBe(1);

        const res2 = await request(app)
            .post("/reset-password")
            .send({ email: "nigam@test.com" });

        expect(res2.status).toBe(200);
        expect(res2.body.remaining).toBe(1);
    });
});