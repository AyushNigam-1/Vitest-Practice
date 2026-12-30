export class OutOfStockError extends Error {
    constructor(itemId: string) {
        super(`Item ${itemId} is out of stock`);
        this.name = "OutOfStockError";
    }
}

export type InventoryRepo = {
    getStock: (itemId: string) => Promise<number>;
    decrementStock: (itemId: string, qty: number) => Promise<void>;
};

export type PaymentGateway = {
    charge: (userId: string, amount: number) => Promise<{ txId: string }>;
};

export type CheckoutDeps = {
    inventory: InventoryRepo;
    payment: PaymentGateway;
};

export async function checkoutItem(
    deps: CheckoutDeps,
    params: { userId: string; itemId: string; unitPrice: number; qty: number; coupon?: string }
) {
    const { userId, itemId, unitPrice, qty, coupon } = params;

    if (qty <= 0 || !Number.isInteger(qty)) {
        throw new Error("Quantity must be a positive integer");
    }

    const available = await deps.inventory.getStock(itemId);
    if (available < qty) {
        throw new OutOfStockError(itemId);
    }

    const subtotal = unitPrice * qty;
    const discount = coupon === "SAVE20" ? subtotal * 0.2 : 0;
    const total = Math.round((subtotal - discount) * 100) / 100;

    const { txId } = await deps.payment.charge(userId, total);
    await deps.inventory.decrementStock(itemId, qty);

    return { txId, total };
}