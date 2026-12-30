import express, { Request, Response, NextFunction } from "express";
import { createTask, getTaskById } from "./taskService";

export function createTaskApp() {
    const app = express();
    app.use(express.json());

    app.post("/tasks", async (req: Request, res: Response, next: NextFunction) => {
        try {
            const { title } = req.body;
            if (typeof title !== "string" || title.trim().length < 3) {
                return res.status(400).json({ error: "Title must be at least 3 characters" });
            }
            const task = await createTask("user-1", title.trim());
            return res.status(201).json(task);
        } catch (err) {
            next(err);
        }
    });

    app.get("/tasks/:id", async (req: Request, res: Response, next: NextFunction) => {
        try {
            const task = await getTaskById(req.params.id as string);
            if (!task) {
                return res.status(404).json({ error: "Task not found" });
            }
            return res.status(200).json(task);
        } catch (err) {
            next(err);
        }
    });

    app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
        res.status(500).json({ error: "Internal server error" });
    });

    return app;
}