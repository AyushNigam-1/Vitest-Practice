import { render, screen, cleanup } from "@testing-library/react";
import { describe, expect, it, afterEach } from "vitest";
import ProductCard from "./ProductCard";

describe("ProductCard", () => {
    afterEach(() => {
        cleanup();
    });

    describe("In-stock state (inStock={true})", () => {
        it("renders the product title and formatted price", () => {
            render(<ProductCard title="Test" price={100} inStock={true} />);

            expect(screen.getByRole("heading", { name: "Test" })).toBeInTheDocument();
            expect(screen.getByText("₹100")).toBeInTheDocument();
        });

        it("renders an enabled 'Buy Now' button", () => {
            render(<ProductCard title="Test" price={100} inStock={true} />);

            expect(screen.getByRole("button", { name: "Buy Now" })).toBeEnabled();
        });

        it("does not render the 'Out of Stock' badge", () => {
            render(<ProductCard title="Test" price={100} inStock={true} />);

            expect(screen.queryByText("Out of Stock")).not.toBeInTheDocument();
        });
    });

    describe("Out-of-stock state (inStock={false})", () => {
        it("renders a disabled 'Unavailable' button", () => {
            render(<ProductCard title="Test" price={100} inStock={false} />);

            expect(
                screen.getByRole("button", { name: "Unavailable" })
            ).toBeDisabled();
        });

        it("renders the 'Out of Stock' badge", () => {
            render(<ProductCard title="Test" price={100} inStock={false} />);

            expect(screen.getByText("Out of Stock")).toBeInTheDocument();
        });
    });
});