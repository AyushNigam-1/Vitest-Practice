import express, { Request, Response, NextFunction } from "express";
import { verifyToken } from "./tokenService";
import { logger } from "./logger";

declare global {
    namespace Express {
        interface Request {
            userId?: string;
        }
    }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        logger.warn("auth.missing_header", { path: req.path });
        return res.status(401).json({ error: "Missing token" });
    }

    const token = authHeader.slice(7);
    const result = verifyToken(token);

    if (!result.valid || !result.userId) {
        return res.status(401).json({ error: "Invalid token" });
    }

    req.userId = result.userId;
    next();
}

export function createApp() {
    const app = express();
    app.use(express.json());

    app.get("/health", (_req, res) => {
        res.status(200).json({ status: "ok" });
    });

    app.get("/me", requireAuth, (req, res) => {
        res.status(200).json({ userId: req.userId });
    });

    return app;
}