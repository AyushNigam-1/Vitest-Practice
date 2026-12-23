import CheckoutSummary from "./CheckoutSummary";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { trackCheckout } from "../components/pricingUtils";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("../components/pricingUtils", async () => {
    const actual = await vi.importActual<typeof import("../components/pricingUtils")>("../components/pricingUtils");
    return {
        ...actual,
        trackCheckout: vi.fn(),
    };
});

describe("CheckoutSummary", () => {
    beforeEach(() => {
        vi.clearAllMocks()
    });

    it("calculates the real discounted total using the actual pricingUtils", async () => {
        render(<CheckoutSummary items={[
            { id: "1", name: "Mouse", price: 1000, qty: 2 },
            { id: "2", name: "Pad", price: 500, qty: 1 },
        ]} />);

        expect(screen.getByText("Total: ₹2500")).toBeInTheDocument()

    });

    it("tracks checkout with the real calculated total and disables the button", async () => {
        const user = userEvent.setup()
        render(<CheckoutSummary items={[
            { id: "1", name: "Mouse", price: 1000, qty: 2 },
            { id: "2", name: "Pad", price: 500, qty: 1 },
        ]} discountPercent={10} />);

        await user.click(screen.getByRole("button", { name: "Place Order" }))

        expect(trackCheckout).toHaveBeenCalledWith(2250, 2)

        expect(screen.getByRole("button", { name: "Order Placed" })).toBeInTheDocument()
    });

    it("clears call history between tests without breaking the mock", async () => {
        const user = userEvent.setup()

        render(<CheckoutSummary items={[{ id: "3", name: "Cable", price: 500, qty: 1 }]} />);

        expect(trackCheckout).not.toHaveBeenCalled()

        await user.click(screen.getByRole("button", { name: "Place Order" }))

        expect(trackCheckout).toHaveBeenCalledWith(500, 1)
    });

});