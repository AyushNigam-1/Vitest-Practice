import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import AccessibleSettingsForm from "./AccessibleSettingsForm";

describe("AccessibleSettingsForm", () => {

    it("moves focus through form controls in logical tab order", async () => {
        const user = userEvent.setup()
        render(<AccessibleSettingsForm onSave={vi.fn()} />);

        const displayName = screen.getByLabelText('Display Name');
        const enableNotification = screen.getByLabelText('Enable Email Notifications');
        const uploadAvatar = screen.getByLabelText('Upload Avatar');

        const submitBtn = screen.getByRole('button', { name: 'Save Settings' });
        const privacyFaq = screen.getByRole('button', { name: 'Privacy FAQ' });

        await user.tab()
        expect(displayName).toHaveFocus();

        await user.tab()
        expect(enableNotification).toHaveFocus();

        await user.tab()
        expect(uploadAvatar).toHaveFocus();

        await user.tab()
        expect(submitBtn).toHaveFocus();

        await user.tab()
        expect(privacyFaq).toHaveFocus();
    });

    it("toggles checkbox state and FAQ accordion aria-expanded attribute", async () => {
        const user = userEvent.setup()
        render(<AccessibleSettingsForm onSave={vi.fn()} />);

        const enableNotification = screen.getByLabelText('Enable Email Notifications');
        const privacyFaq = screen.getByRole('button', { name: 'Privacy FAQ' });

        expect(enableNotification).not.toBeChecked();
        await user.click(enableNotification);
        expect(enableNotification).toBeChecked();

        expect(privacyFaq).toHaveAttribute("aria-expanded", "false");

        expect((screen.queryByText("Your display name is visible to other workspace members."))).not.toBeInTheDocument()

        await user.click(privacyFaq)
        expect(privacyFaq).toHaveAttribute("aria-expanded", "true");

        expect((screen.queryByText("Your display name is visible to other workspace members."))).toBeInTheDocument()
    });

    it("marks Display Name as aria-invalid on empty submit and clears it when typing", async () => {
        const user = userEvent.setup()
        const onSubmit = vi.fn()
        render(<AccessibleSettingsForm onSave={onSubmit} />);

        const displayName = screen.getByLabelText('Display Name');
        expect(displayName).toHaveAttribute("aria-invalid", "false");
        const submitBtn = screen.getByRole('button', { name: 'Save Settings' });

        await user.click(submitBtn)
        expect(displayName).toHaveAttribute("aria-invalid", "true")
        expect(screen.queryByRole("alert")).toHaveTextContent("Display name is required");

        expect(onSubmit).not.toHaveBeenCalled()
        await user.type(displayName, "Ayush");
        expect(displayName).toHaveAttribute("aria-invalid", "false")

        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("uploads an avatar with user.upload() and submits all settings", async () => {

        const user = userEvent.setup()
        const file = new File(["avatar-bytes"], "profile.png", { type: "image/png" })

        const onSubmit = vi.fn()
        render(<AccessibleSettingsForm onSave={onSubmit} />);

        const enableNotification = screen.getByLabelText('Enable Email Notifications');
        const displayName = screen.getByLabelText('Display Name');
        await user.type(displayName, "Ayush");
        await user.click(enableNotification)

        await user.upload(screen.getByLabelText("Upload Avatar"), file)
        expect((screen.queryByText("Selected file: profile.png"))).toBeInTheDocument()

        const submitBtn = screen.getByRole('button', { name: 'Save Settings' });

        await user.click(submitBtn)
        expect(onSubmit).toHaveBeenCalledWith({ displayName: "Ayush", emailNotifications: true, avatarName: "profile.png" })
    });
});