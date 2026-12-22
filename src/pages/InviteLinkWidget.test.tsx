import InviteLinkWidget from "./InviteLinkWidget";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { act, fireEvent, render, screen } from "@testing-library/react";

describe("InviteLinkWidget", () => {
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

    it("Initializes role from localStorage", async () => {
        localStorage.setItem("defaultInviteRole", "editor")

        render(<InviteLinkWidget workspaceId="test" />);

        expect(screen.getByLabelText("Default Role")).toHaveValue("editor")
        expect(screen.getByRole("textbox", { name: "Invite URL" })).toHaveValue(
            `${window.location.origin}/join/test?role=editor`
        );
    });

    it("Updates role and persists to localStorage", async () => {
        const user = userEvent.setup()

        render(<InviteLinkWidget workspaceId="test" />);
        const select = screen.getByLabelText("Default Role")
        await user.click(select)
        await user.selectOptions(select, "admin")
        expect(localStorage.getItem("defaultInviteRole")).toBe("admin")

    });

    it("copies link and resets 'Copied!' after 2 seconds", async () => {
        vi.useFakeTimers();

        render(<InviteLinkWidget workspaceId="test" />);

        const expectedUrl = `${window.location.origin}/join/test?role=viewer`;

        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "Copy Link" }));
        });

        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(expectedUrl);
        expect(screen.getByRole("button", { name: "Copied!" })).toBeInTheDocument();

        act(() => {
            vi.advanceTimersByTime(2000);
        });

        expect(
            screen.getByRole("button", { name: "Copy Link" })
        ).toBeInTheDocument();
    });
});