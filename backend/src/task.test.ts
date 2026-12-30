import request from "supertest"
import { createTaskApp } from "./taskApp";
import { afterEach, describe, expect, it, vi } from "vitest";

const { mockCreateTask, mockGetTask } = vi.hoisted(() => ({
    mockCreateTask: vi.fn(),
    mockGetTask: vi.fn()
}))

vi.mock("./taskService", () => ({
    createTask: mockCreateTask,
    getTaskById: mockGetTask
}))

describe("App Test", () => {
    afterEach(() => vi.clearAllMocks())
    it("should create a task with valid title", async () => {
        mockCreateTask.mockResolvedValueOnce({ title: "Write tests" })
        const app = createTaskApp()
        const res = await request(app).post("/tasks").send({ title: "  Write tests  " })

        expect(res.body).toEqual({ title: "Write tests" })
        expect(res.status).toBe(201)

        expect(mockCreateTask).toHaveBeenCalledTimes(1)
        expect(mockCreateTask).toHaveBeenCalledWith("user-1", "Write tests")
    });

    it("should return 404 with invalid title", async () => {
        const app = createTaskApp()
        const res = await request(app).post("/tasks").send({ title: "ab" })

        expect(res.status).toBe(400)
        expect(mockCreateTask).not.toHaveBeenCalled()
    });

    it("should return 404 when task is not found", async () => {
        mockGetTask.mockResolvedValueOnce(null)

        const app = createTaskApp()
        const res = await request(app).get("/tasks/100")

        expect(res.status).toBe(404);
        expect(res.body).toEqual({ error: "Task not found" });
    });

    it("Get /me return 401 with invalid authorization header", async () => {
        mockGetTask.mockRejectedValue(new Error("DB connection lost"))

        const app = createTaskApp()
        const res = await request(app).get("/tasks/100")

        expect(res.status).toBe(500);
        expect(res.body).toEqual({ error: "Internal server error" });
    });
});