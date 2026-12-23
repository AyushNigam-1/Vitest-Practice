import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen, act } from "@testing-library/react";
import { UserProvider } from "./UserContext";
import SupportTicketModal from "./SupportTicketModal";
import SupportTicketModalProps from "./SupportTicketModal";
import { submitTicket } from "../services/ticketApi";
import { notify } from "../components/notify";

vi.mock("../services/ticketApi", () => ({
    submitTicket: vi.fn()
}))

vi.mock("../components/Modal", () => ({
    Modal: ({ open, children }: { open: boolean; children: React.ReactNode }) =>
        open ? <div>{children}</div> : null,
}));

vi.mock("../components/notify", () => ({
    notify: {
        success: vi.fn(),
        error: vi.fn(),
    },
}));

const createMockTicket = (overrides?: any) => ({
    subject: "string",
    priority: "string",
    attachmentName: "string",
    ...overrides,
});

const renderModal = (
    props: Partial<React.ComponentProps<typeof SupportTicketModalProps>> = {}
) => {
    const defaultProps = {
        open: true,
        isPremium: false,
        onClose: vi.fn(),
        ...props,
    };

    return {
        ...render(
            <UserProvider email={"test@example.com"}>
                <SupportTicketModal {...defaultProps} />
            </UserProvider>
        ),
        ...defaultProps,
    };
};

describe("BookSearchModal", () => {

    beforeEach(() => {
        localStorage.clear();

        Object.defineProperty(navigator, "clipboard", {
            value: {
                writeText: vi.fn().mockResolvedValue(undefined),
            },
            writable: true,
            configurable: true,
        });
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it("renders initial state and toggles Priority Support badge on rerender", async () => {
        const { rerender, onClose } = renderModal({ isPremium: false });

        expect(screen.getByText("Signed in as test@example.com")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Submit Ticket" })).toBeDisabled();
        expect(screen.queryByText("Priority Support")).not.toBeInTheDocument()

        rerender(
            <UserProvider email="test@example.com">
                <SupportTicketModal open={true} isPremium={true} onClose={onClose} />
            </UserProvider>
        );

        expect(screen.getByText("Priority Support")).toBeInTheDocument();
    });

    it("clears subject input and closes modal on Escape key", async () => {
        const user = userEvent.setup();
        const { onClose } = renderModal();
        const input = screen.getByLabelText("Subject")
        await user.type(input, "Login Broken");
        await user.click(screen.getByRole("button", { name: "Clear" }));

        expect(input).toHaveValue("")

        fireEvent.keyDown(input, { key: "Escape" })
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("attaches and removes a screenshot file", async () => {
        const file = new File(["img"], "bug.png", { type: "image/png" })
        const user = userEvent.setup();
        renderModal();

        fireEvent.change(screen.getByLabelText("Attach Screenshot"), { target: { files: [file] } })

        expect(screen.getByText("bug.png")).toBeInTheDocument();
        await user.click(screen.getByRole("button", { name: "Remove File" }));
        expect(screen.queryByText("bug.png")).not.toBeInTheDocument();
    });

    it("initializes priority from localStorage and persists changes", async () => {
        localStorage.setItem("defaultTicketPriority", "high")
        const user = userEvent.setup();
        renderModal();

        expect(screen.getByLabelText("Priority")).toHaveValue("high")
        await user.selectOptions(screen.getByLabelText("Priority"), "low");

        expect(localStorage.getItem("defaultTicketPriority")).toBe("low");
    });

    it("submits ticket, shows toast, and copies ticket ID with 2s timer reset", async () => {
        vi.mocked(submitTicket).mockResolvedValueOnce(createMockTicket({ id: "TKT-99" }));

        const user = userEvent.setup();
        const writeTextSpy = vi
            .spyOn(navigator.clipboard, "writeText")
            .mockResolvedValue(undefined);
        renderModal();

        await user.type(screen.getByLabelText("Subject"), "Payment failed");
        await user.click(screen.getByRole("button", { name: "Submit Ticket" }));

        expect(screen.getByText("Ticket ID: TKT-99")).toBeInTheDocument();
        expect(submitTicket).toHaveBeenCalledWith({ subject: "Payment failed", priority: "normal", attachmentName: undefined });
        expect(notify.success).toHaveBeenCalledWith("Ticket submitted!")
        vi.useFakeTimers();
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Copy Ticket ID" }));
        });

        expect(writeTextSpy).toHaveBeenCalledWith("TKT-99");
        expect(screen.getByRole("button", { name: "Copied!" })).toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(2000);
        });

        expect(
            screen.getByRole("button", { name: "Copy Ticket ID" })
        ).toBeInTheDocument();
    });

    it("shows API error message and fallback message on submission failure", async () => {
        vi.mocked(submitTicket).mockRejectedValueOnce(new Error("Rate limited"));

        const user = userEvent.setup();
        renderModal();

        await user.type(screen.getByLabelText("Subject"), "Login Broken");
        await user.click(screen.getByRole("button", { name: "Submit Ticket" }));
        expect(notify.error).toHaveBeenCalledWith("Rate limited")
    });

    it("shows API error message and fallback message on submission failure", async () => {
        vi.mocked(submitTicket).mockRejectedValueOnce({ status: 500 });

        const user = userEvent.setup();
        renderModal();

        await user.type(screen.getByLabelText("Subject"), "Login Broken");
        await user.click(screen.getByRole("button", { name: "Submit Ticket" }));
        expect(notify.error).toHaveBeenCalledWith("Failed to submit ticket.")
    });
});