import { useState } from "react";
import { calculateTotal, trackCheckout, type CartItem } from "../components/pricingUtils";

interface CheckoutSummaryProps {
    items: CartItem[];
    discountPercent?: number;
}

export default function CheckoutSummary({
    items,
    discountPercent = 0,
}: CheckoutSummaryProps) {
    const [placed, setPlaced] = useState(false);
    const total = calculateTotal(items, discountPercent);

    const handleCheckout = () => {
        trackCheckout(total, items.length);
        setPlaced(true);
    };

    return (
        <section>
            <h2>Order Summary</h2>
            <p>Total: ₹{total}</p>
            <button type="button" onClick={handleCheckout} disabled={placed}>
                {placed ? "Order Placed" : "Place Order"}
            </button>
        </section>
    );
}