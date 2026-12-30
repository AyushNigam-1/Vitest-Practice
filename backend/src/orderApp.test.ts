import request from "supertest"
import { createOrderApp } from "./orderApp";
import { afterEach, describe, expect, it, vi } from "vitest";
import { listOrders, refundPayment, sendRefundEmail } from "./orderServices";

vi.mock("./orderServices")

describe("App Test", () => {
    afterEach(() => vi.clearAllMocks())

    it("should return orders correctly", async () => {
        vi.mocked(listOrders).mockResolvedValueOnce([])
        const app = createOrderApp()

        const res = await request(app).get("/orders").query({ status: "paid", limit: "5" })
        expect(res.status).toBe(200);
        expect(listOrders).toHaveBeenCalledWith("paid", 5);
        expect(res.body).toEqual({ orders: [] });
    });

    it("should fail with invalid limit value", async () => {
        const app = createOrderApp()

        const res = await request(app).get("/orders").query({ status: "paid", limit: "abc" })
        expect(res.status).toBe(400);
        expect(listOrders).not.toHaveBeenCalled();
    });

    it("should fail with unauthenticated and unauthorized user role", async () => {
        const app = createOrderApp()

        const res1 = await request(app).post("/orders/1/refund")
        expect(res1.status).toBe(401);
        expect(refundPayment).not.toHaveBeenCalled();

        const res2 = await request(app).post("/orders/1/refund").set("x-user-role", "viewer")
        expect(res2.status).toBe(403);
        expect(refundPayment).not.toHaveBeenCalled();
    });

    it("should pass with authorized user", async () => {
        vi.mocked(refundPayment).mockResolvedValueOnce({ refundId: "ref_123" })
        const app = createOrderApp()

        const res1 = await request(app).post("/orders/ord_1/refund").set("x-user-role", "admin")
        expect(res1.status).toBe(200);
        expect(sendRefundEmail).toHaveBeenCalledWith("ord_1", "ref_123");
        expect(res1.body).toEqual({ status: "refunded", refundId: "ref_123" });
    });

    it("should fail when stripe is down", async () => {
        vi.mocked(refundPayment).mockRejectedValueOnce(new Error("Stripe down"))
        const app = createOrderApp()

        const res1 = await request(app).post("/orders/ord_1/refund").set("x-user-role", "admin")
        expect(res1.status).toBe(500);
        expect(sendRefundEmail).not.toHaveBeenCalled();
    });
});