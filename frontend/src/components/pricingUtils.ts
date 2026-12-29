export interface CartItem {
    id: string;
    name: string;
    price: number;
    qty: number;
}

export function calculateTotal(items: CartItem[], discountPercent = 0): number {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
    return Math.round(subtotal * (1 - discountPercent / 100));
}

export function trackCheckout(total: number, itemCount: number): void {
    // Pretend this sends an analytics event in production
    console.log("Tracking checkout:", { total, itemCount });
}