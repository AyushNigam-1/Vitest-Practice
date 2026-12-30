// resetApp.ts
import express, { Request, Response } from "express";

export function createResetApp(maxRequests = 2) {
    const app = express();
    app.use(express.json());

    const attempts = new Map<string, number>();

    app.post("/reset-password", (req: Request, res: Response) => {
        const { email } = req.body;
        if (!email || typeof email !== "string") {
            return res.status(400).json({ error: "Email is required" });
        }

        const count = attempts.get(email) ?? 0;
        if (count >= maxRequests) {
            return res.status(429).json({ error: "Too many requests" });
        }

        attempts.set(email, count + 1);
        return res.status(200).json({ message: "Reset link sent", remaining: maxRequests - (count + 1) });
    });

    return app;
}