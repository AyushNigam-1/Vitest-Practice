import express, { Request, Response, NextFunction } from "express";
import { listOrders, refundPayment, sendRefundEmail } from "./orderServices";

function requireAdmin(req: Request, res: Response, next: NextFunction) {
    const role = req.headers["x-user-role"];
    if (!role) {
        return res.status(401).json({ error: "Missing role header" });
    }
    if (role !== "admin") {
        return res.status(403).json({ error: "Admin access required" });
    }
    next();
}

export function createOrderApp() {
    const app = express();
    app.use(express.json());

    app.get("/orders", async (req: Request, res: Response, next: NextFunction) => {
        try {
            const status = typeof req.query.status === "string" ? req.query.status : undefined;
            const limit = req.query.limit ? Number(req.query.limit) : 10;

            if (Number.isNaN(limit) || limit < 1) {
                return res.status(400).json({ error: "Invalid limit" });
            }

            const orders = await listOrders(status, limit);
            return res.status(200).json({ orders });
        } catch (err) {
            next(err);
        }
    });

    app.post("/orders/:id/refund", requireAdmin, async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { refundId } = await refundPayment(req.params.id as string);
            await sendRefundEmail(req.params.id as string, refundId);
            return res.status(200).json({ status: "refunded", refundId });
        } catch (err) {
            next(err);
        }
    });

    app.use((_err: Error, _req: Request, res: Response, _next: NextFunction) => {
        res.status(500).json({ error: "Internal server error" });
    });

    return app;
}