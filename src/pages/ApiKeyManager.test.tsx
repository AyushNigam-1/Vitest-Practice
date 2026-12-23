import ApiKeyManager from "./ApiKeyManager";
import { notify } from "../components/notify";
import userEvent from "@testing-library/user-event";
import { createKey, fetchKeys } from "../services/keyApi";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../services/keyApi", () => ({
    fetchKeys: vi.fn(),
    createKey: vi.fn()
}))

vi.mock("../components/notify", () => ({
    notify: {
        success: vi.fn(),
        error: vi.fn(),
    },
}));

describe("BookSearchModal", () => {

    beforeEach(() => {
        Object.defineProperty(navigator, "clipboard", {
            value: {
                writeText: vi.fn().mockResolvedValue(undefined),
            },
            writable: true,
            configurable: true,
        });
    });

    afterEach(() => {
        vi.useRealTimers()
    })

    it("loads and displays existing API keys on mount", async () => {
        vi.mocked(fetchKeys).mockResolvedValueOnce([{ id: "k1", name: "Prod Key", value: "sk_prod_123" }]);
        render(<ApiKeyManager />);

        expect(await screen.findByText("Prod Key")).toBeInTheDocument();
        expect(screen.queryByText("Loading keys...")).not.toBeInTheDocument()
    });

    it("keeps Create Key disabled when empty and enables it when typing", async () => {
        vi.mocked(fetchKeys).mockResolvedValueOnce([]);
        const user = userEvent.setup()
        render(<ApiKeyManager />);
        expect(await screen.findByRole("button", { name: "Create Key" })).toBeDisabled();
        await user.type(screen.getByLabelText("Key Name"), "Staging");
        expect(await screen.findByRole("button", { name: "Create Key" })).not.toBeDisabled();
    });

    it("shows an error notification when creating a key fails", async () => {
        vi.mocked(fetchKeys).mockResolvedValueOnce([]);
        vi.mocked(createKey).mockRejectedValueOnce(new Error("Limit reached"));

        const user = userEvent.setup();
        render(<ApiKeyManager />);

        await user.type(screen.getByLabelText("Key Name"), "Staging");
        await user.click(screen.getByRole("button", { name: "Create Key" }));
        expect(notify.error).toHaveBeenCalledWith("Limit reached");
    });

    it("copies an API key and resets the button text after 2 seconds", async () => {
        vi.mocked(fetchKeys).mockResolvedValueOnce([{ id: "k1", name: "Prod Key", value: "sk_prod_123" }]);

        render(<ApiKeyManager />);
        expect(await screen.findByText("Copy Prod Key")).toBeInTheDocument();
        vi.useFakeTimers()
        await act(() => {
            fireEvent.click(screen.getByRole("button", { name: "Copy Prod Key" }));
        })
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith("sk_prod_123");
        expect(screen.getByRole("button", { name: "Copied!" })).toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(2000)
        })
        expect(screen.getByRole("button", { name: "Copy Prod Key" })).toBeInTheDocument();
    });

    it("shows an offline alert when the browser goes offline", async () => {
        vi.mocked(fetchKeys).mockResolvedValueOnce([]);
        render(<ApiKeyManager />);

        act(() => {
            window.dispatchEvent(new Event("offline"));
        });

        expect(screen.getByText("You are offline")).toBeInTheDocument();
    });
});