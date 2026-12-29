import { LoginForm } from "./LoginForm";
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";


describe("", () => {
    it("submits the form with valid inputs", async () => {
        const onSubmit = vi.fn()
        render(<LoginForm onSubmit={onSubmit} />)
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Email"), "ayush@gmail.com")
        await user.type(screen.getByLabelText("Password"), "12345678")
        await user.click(screen.getByRole("button", { name: "Sign in" }))

        expect(onSubmit).toHaveBeenCalledOnce()
        expect(onSubmit).toHaveBeenCalledWith({
            email: "ayush@gmail.com",
            password: "12345678",
        });
    })

    const conditions = [
        { field: "email", email: "ayushgmail.com", expectedError: "Please enter a valid email" },
        { field: "password", password: "12345", expectedError: "Password must be at least 6 characters" },
    ];
    it.each(conditions)("shows error with invalid $field", async ({ email, password, expectedError }) => {
        const onSubmit = vi.fn()
        render(<LoginForm onSubmit={onSubmit} />)
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Email"), email ?? "ayush@gmail.com")
        await user.type(screen.getByLabelText("Password"), password ?? "12345678")
        await user.click(screen.getByRole("button", { name: "Sign in" }))

        expect(onSubmit).not.toHaveBeenCalled()
        expect(await screen.findByRole("alert")).toHaveTextContent(expectedError)
    })

    it("shows error and re-enables button when submit fails", async () => {
        const onSubmit = vi.fn().mockRejectedValue(new Error())
        render(<LoginForm onSubmit={onSubmit} />)
        const user = userEvent.setup()

        await user.type(screen.getByLabelText("Email"), "ayush@gmail.com")
        await user.type(screen.getByLabelText("Password"), "12345678")
        await user.click(screen.getByRole("button", { name: "Sign in" }))

        expect(await screen.findByRole("alert")).toHaveTextContent("Invalid credentials")
        expect(screen.getByRole("button", { name: "Sign in" })).toBeEnabled()
    })
})