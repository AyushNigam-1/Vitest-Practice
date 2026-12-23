import SignupValidator, { type UserRole } from "./SignupValidator";
import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";

const roleCases: {
    role: UserRole;
    canManageUsers: boolean;
    canEditContent: boolean;
    isReadOnly: boolean;
}[] = [
        { role: "admin", canManageUsers: true, canEditContent: true, isReadOnly: false },
        { role: "editor", canManageUsers: false, canEditContent: true, isReadOnly: false },
        { role: "viewer", canManageUsers: false, canEditContent: false, isReadOnly: true },
    ];

const conditions = [
    { password: "Has Space1", expectedError: "Password cannot contain spaces" },
    { password: "Ab1", expectedError: "Password must be at least 8 characters" },
    { password: "NoNumbersHere", expectedError: "Password must contain a number" },
    { password: "lowercase1", expectedError: "Password must contain an uppercase letter" },
];

describe("InvoiceTable", () => {
    it.each(conditions)("shows '$expectedError' for password '$password'", async ({ password, expectedError }) => {
        const user = userEvent.setup()
        const onSubmit = vi.fn()

        render(<SignupValidator onSubmit={onSubmit} role="admin" />);
        await user.type(screen.getByLabelText("Password"), password);

        await user.click(screen.getByRole("button",
            { name: "Sign Up" }
        ))

        expect(screen.queryByRole("alert")).toHaveTextContent(expectedError);
        expect(onSubmit).not.toHaveBeenCalled()
    });

    it("Valid submission (regular it)", async () => {
        const user = userEvent.setup()
        const onSubmit = vi.fn()

        render(<SignupValidator onSubmit={onSubmit} role="admin" />);

        await user.type(screen.getByLabelText("Username"), "ayush");
        await user.type(screen.getByLabelText("Password"), "StrongPass1");
        await user.click(screen.getByRole("button", { name: "Sign Up" }))

        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        expect(onSubmit).toHaveBeenCalledWith({ username: "ayush", password: "StrongPass1" })
    });

    describe.each(roleCases)(
        "when role is $role",
        ({ role, canManageUsers, canEditContent, isReadOnly }) => {
            it("renders the correct permission controls", () => {
                render(<SignupValidator role={role} onSubmit={vi.fn()} />);

                const manageBtn = screen.queryByRole("button", { name: "Manage Users" });
                const editBtn = screen.queryByRole("button", { name: "Edit Content" });
                const readOnlyMsg = screen.queryByText("Read-only access");

                if (canManageUsers) {
                    expect(manageBtn).toBeInTheDocument();
                } else {
                    expect(manageBtn).not.toBeInTheDocument();
                }
                if (canEditContent) {
                    expect(editBtn).toBeInTheDocument();
                } else {
                    expect(editBtn).not.toBeInTheDocument();
                }
                if (isReadOnly) {
                    expect(readOnlyMsg).toBeInTheDocument();
                } else {
                    expect(readOnlyMsg).not.toBeInTheDocument();
                }
            });
        }
    );
});



