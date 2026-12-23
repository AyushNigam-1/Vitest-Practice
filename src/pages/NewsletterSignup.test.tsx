import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { render, screen, waitFor } from "@testing-library/react";
import NewsletterSignup from "./NewsletterSignup";
import { subscribeToNewsletter } from "../services/newsletterApi";


const { mockPush, mockSuccess, mockError } = vi.hoisted(() => ({
    mockPush: vi.fn(),
    mockSuccess: vi.fn(),
    mockError: vi.fn()
}))

vi.mock("../services/newsletterApi", () => ({
    subscribeToNewsletter: vi.fn()
}))

vi.mock("../components/navigation", () => ({
    useRouter: vi.fn(() => ({ push: mockPush })),
}));

vi.mock("../components/toast", () => ({
    toast: {
        success: mockSuccess,
        error: mockError,
    }
}));

describe("NewsletterSignup", () => {

    it("Initializes role from localStorage", async () => {
        vi.mocked(subscribeToNewsletter).mockResolvedValueOnce({ ok: true })
        const user = userEvent.setup()
        render(<NewsletterSignup />);
        await user.type(screen.getByLabelText("Email Address"), "dev@example.com")
        await user.click(screen.getByRole("button", { name: "Subscribe" }))

        await waitFor(() => {
            expect(mockPush).toHaveBeenCalledWith("/thank-you")
        })
        expect(subscribeToNewsletter).toHaveBeenCalledWith("dev@example.com")
        expect(mockSuccess).toHaveBeenCalledWith("Subscribed!")
    });

    it("PI error without a message (fallback)", async () => {
        vi.mocked(subscribeToNewsletter).mockRejectedValueOnce({ status: 500 })

        const user = userEvent.setup()
        render(<NewsletterSignup />);
        await user.type(screen.getByLabelText("Email Address"), "dev@example.com")
        await user.click(screen.getByRole("button", { name: "Subscribe" }))
        expect(mockError).toHaveBeenCalledWith("Subscription failed.")

    });

    it("API error with a message", async () => {
        vi.mocked(subscribeToNewsletter).mockRejectedValueOnce(new Error("Already subscribed"))

        const user = userEvent.setup()
        render(<NewsletterSignup />);
        await user.type(screen.getByLabelText("Email Address"), "dev@example.com")
        await user.click(screen.getByRole("button", { name: "Subscribe" }))
        expect(mockError).toHaveBeenCalledWith("Already subscribed")
        expect(mockPush).not.toHaveBeenCalled()

    });
});