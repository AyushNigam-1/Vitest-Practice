import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { UserList } from "./UserList";
import userEvent from "@testing-library/user-event";


describe("UserList", () => {

    afterEach(() => {
        vi.restoreAllMocks()
    })

    it("shows loading, fetch users and populate users", async () => {
        vi.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            json: async () => [{ id: 1, name: "Ayush", role: "SDET" }],
        } as Response)

        render(<UserList />);

        expect(screen.getByRole("status")).toBeInTheDocument()

        expect(await screen.findByText("Ayush (SDET)")).toBeInTheDocument()

        expect(screen.queryByRole("status")).not.toBeInTheDocument()
    });

    it("shows empty state when no users list is empty", async () => {
        vi.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: true,
            json: async () => [],
        } as Response)

        render(<UserList />);

        expect(screen.getByRole("status")).toBeInTheDocument()

        expect(await screen.findByText("No users found")).toBeInTheDocument()
    });

    it("shows error state when the api fails", async () => {
        vi.spyOn(globalThis, "fetch").mockResolvedValue({
            ok: false,
            json: async () => [],
        } as Response)

        render(<UserList />);

        expect(screen.getByRole("status")).toBeInTheDocument()

        expect(await screen.findByRole("alert")).toHaveTextContent("Failed to load users")
    });

    it("retries fetching users and recovers on Retry click", async () => {
        const user = userEvent.setup()

        const fetchSpy = vi
            .spyOn(globalThis, "fetch")
            .mockRejectedValueOnce(new Error("Network error"))
            .mockResolvedValueOnce({
                ok: true,
                json: async () => [{ id: 1, name: "Ayush", role: "SDET" }],
            } as Response);

        render(<UserList />);

        expect(screen.getByRole("status")).toBeInTheDocument()

        await user.click(await screen.findByRole("button", { name: "Retry" }))

        expect(await screen.findByText("Ayush (SDET)")).toBeInTheDocument()

        expect(fetchSpy).toHaveBeenCalledTimes(2)
    });
});



