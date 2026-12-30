import request from "supertest"
import { createTaskApp } from "./taskApp";
import { afterEach, describe, expect, it, vi } from "vitest";
import { withRetry } from "./retry";

// const { mockCreateTask, mockGetTask } = vi.hoisted(() => ({
//     mockCreateTask: vi.fn(),
//     mockGetTask: vi.fn()
// }))

// vi.mock("./taskService", () => ({
//     createTask: mockCreateTask,
//     getTaskById: mockGetTask
// }))

describe("App Test", () => {

    afterEach(() => vi.clearAllMocks())

    it("should get resolved without retrying", async () => {
        const timeoutSpy = vi.spyOn(globalThis, "setTimeout")
        const func = vi.fn().mockResolvedValue({ stauts: "ok" })

        const res = await withRetry(func)

        expect(res).toEqual({ stauts: "ok" })
        expect(func).toHaveBeenCalledTimes(1)
        expect(timeoutSpy).toHaveBeenCalledTimes(0)
    });

    it("should get resolved in 3rd attempt", async () => {
        vi.useFakeTimers();
        const timeoutSpy = vi.spyOn(globalThis, "setTimeout");
        const func = vi.fn()
            .mockRejectedValueOnce(new Error("Network timeout"))
            .mockRejectedValueOnce(new Error("Network timeout"))
            .mockResolvedValue({ status: "ok" });

        const promise = withRetry(func);

        await vi.advanceTimersByTimeAsync(300)

        const res = await promise;
        expect(res).toEqual({ status: "ok" });
        expect(func).toHaveBeenCalledTimes(3);
        expect(timeoutSpy).toHaveBeenCalledTimes(2);
    });

    it("should return error after all retry attempts", async () => {
        vi.useFakeTimers();
        const timeoutSpy = vi.spyOn(globalThis, "setTimeout");
        const func = vi.fn().mockRejectedValue(new Error("Network timeout"));

        const promise = withRetry(func);
        const assertion = expect(promise).rejects.toThrow("Network timeout");

        await vi.advanceTimersByTimeAsync(700)

        await assertion;
        expect(func).toHaveBeenCalledTimes(4);
        expect(timeoutSpy).toHaveBeenCalledTimes(3);
    });

    it("should not run retry before 100ms", async () => {
        vi.useFakeTimers();
        const func = vi.fn()
            .mockRejectedValueOnce(new Error("Network timeout"))
            .mockResolvedValue({ status: "ok" });

        const promise = withRetry(func);

        await vi.advanceTimersByTimeAsync(99);
        expect(func).toHaveBeenCalledTimes(1);

        await vi.advanceTimersByTimeAsync(1);
        expect(func).toHaveBeenCalledTimes(2);

        const res = await promise;
        expect(res).toEqual({ status: "ok" });
    });
});