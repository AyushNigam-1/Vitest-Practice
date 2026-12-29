import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import CouponForm from "./CouponForm";

describe("CouponForm", () => {
    const removeMock = vi.fn()

    it("The Apply button is disabled when the input is empty", () => {
        render(<CouponForm isApplied={false} onApply={vi.fn()} onRemove={vi.fn()} />);

        expect(screen.getByRole("textbox", { name: "Promo Code" })).not.toHaveValue();

        expect(screen.getByRole("button", { name: "Apply" })).toBeDisabled()
    });

    it("Typing 'SAVE20' into the input and clicking 'Apply' calls onApply once with 'SAVE20'", async () => {
        const user = userEvent.setup()
        const onApply = vi.fn()

        render(<CouponForm isApplied={false} onApply={onApply} onRemove={vi.fn()} />);

        const applyBtn = screen.getByRole("button", { name: "Apply" })
        await user.type(screen.getByRole("textbox", { name: "Promo Code" }), "SAVE20")

        fireEvent.click(applyBtn)

        expect(onApply).toHaveBeenCalledTimes(1)
        expect(onApply).toHaveBeenCalledWith("SAVE20")
    });

    it("Typing 'SAVE20' and clicking 'Clear' resets the input value to ''.", async () => {
        const user = userEvent.setup()
        render(<CouponForm isApplied={false} onApply={vi.fn()} onRemove={vi.fn()} />);

        const input = screen.getByRole("textbox", { name: "Promo Code" })
        await user.type(input, "SAVE20")
        await user.click(screen.getByRole("button", { name: "Clear" }))

        expect(input).toHaveValue("")
    });

    it("Start with isApplied={false}, then rerender with isApplied={true}:Input becomes disabled.'Apply' button disappears and 'Remove' button appears. Clicking 'Remove' calls onRemove once", async () => {
        const user = userEvent.setup()
        const { rerender } = render(<CouponForm isApplied={false} onApply={vi.fn()} onRemove={vi.fn()} />);

        rerender(<CouponForm isApplied={true} onApply={vi.fn()} onRemove={removeMock} />);

        expect(screen.queryByRole("textbox", { name: "Promo Code" })).toBeDisabled()
        expect(screen.queryByRole("button", { name: "Apply" })).not.toBeInTheDocument()
        expect(screen.getByRole("button", { name: "Remove" })).toBeInTheDocument()
        await user.click(screen.getByRole("button", { name: "Remove" }))

        expect(removeMock).toHaveBeenCalledTimes(1)
    });
});