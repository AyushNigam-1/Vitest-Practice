import React from "react";
import { api } from "../services/workspaceApi";
import userEvent from "@testing-library/user-event";
import WorkspaceDashboard from "./WorkspaceDashboard";
import { render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi, beforeEach, afterEach } from "vitest";

const { mockScrollToIndex, mockNotifySuccess, mockNotifyError } = vi.hoisted(
    () => ({
        mockScrollToIndex: vi.fn(),
        mockNotifySuccess: vi.fn(),
        mockNotifyError: vi.fn(),
    })
);

vi.mock("../services/workspaceApi", () => ({
    api: {
        get: vi.fn(),
        post: vi.fn(),
        delete: vi.fn(),
    },
}));

vi.mock("../components/notify", () => ({
    notify: {
        success: mockNotifySuccess,
        error: mockNotifyError,
    },
}));

vi.mock("../components/VirtualList", () => ({
    VirtualList: React.forwardRef(
        ({ children }: { children: React.ReactNode }, ref: React.Ref<unknown>) => {
            React.useImperativeHandle(ref, () => ({
                scrollToIndex: mockScrollToIndex,
            }));
            return <div>{children}</div>;
        }
    ),
}));

describe("WorkspaceDashboard", () => {
    const originalLocation = window.location;

    beforeEach(() => {
        vi.mocked(api.get).mockImplementation((url: string) => {
            if (url === "/workspace") {
                return Promise.resolve({ name: "Acme Corp" });
            }
            if (url === "/members") {
                return Promise.resolve([
                    { id: "m1", name: "Alice" },
                    { id: "m2", name: "Bob" },
                ]);
            }
            return Promise.resolve({});
        });

        Object.defineProperty(window, "location", {
            value: { ...originalLocation, href: "" },
            writable: true,
            configurable: true,
        });
    });

    afterEach(() => {
        Object.defineProperty(window, "location", {
            value: originalLocation,
            writable: true,
            configurable: true,
        });
    });

    it("loads workspace name and members via URL-routed parallel fetches", async () => {
        render(<WorkspaceDashboard />);

        expect(
            await screen.findByRole("heading", { name: "Acme Corp" })
        ).toBeInTheDocument();
        expect(screen.getByText("Alice")).toBeInTheDocument();
        expect(screen.getByText("Bob")).toBeInTheDocument();
    });

    it("removes a member optimistically and shows a success notification", async () => {
        vi.mocked(api.delete).mockResolvedValueOnce(undefined);
        const user = userEvent.setup();

        render(<WorkspaceDashboard />);

        const removeAliceBtn = await screen.findByRole("button", {
            name: "Remove Alice",
        });
        await user.click(removeAliceBtn);

        expect(screen.queryByText("Alice")).not.toBeInTheDocument();

        await waitFor(() => {
            expect(mockNotifySuccess).toHaveBeenCalledWith("Member removed");
        });

        expect(api.delete).toHaveBeenCalledWith("/members/m1");
    });

    it("redirects window.location.href when Connect Slack is clicked", async () => {
        vi.mocked(api.post).mockResolvedValueOnce({
            authUrl: "https://slack.com/oauth/authorize",
        });
        const user = userEvent.setup();

        render(<WorkspaceDashboard />);

        await user.click(screen.getByRole("button", { name: "Connect Slack" }));

        await waitFor(() => {
            expect(window.location.href).toBe("https://slack.com/oauth/authorize");
        });

        expect(api.post).toHaveBeenCalledWith("/integrations/slack");
    });

    it("calls scrollToIndex with the last activity index via imperative ref", async () => {
        const user = userEvent.setup();

        render(<WorkspaceDashboard />);

        await user.click(screen.getByRole("button", { name: "Jump to Latest" }));

        expect(mockScrollToIndex).toHaveBeenCalledTimes(1);
        expect(mockScrollToIndex).toHaveBeenCalledWith(2);
    });
});