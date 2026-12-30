export type Order = {
    id: string;
    amount: number;
    status: "paid" | "refunded" | "pending";
};

export async function listOrders(status?: string, limit?: number): Promise<Order[]> {
    throw new Error("Real DB should not be called");
}

export async function refundPayment(orderId: string): Promise<{ refundId: string }> {
    throw new Error("Real Stripe API should not be called");
}

export async function sendRefundEmail(orderId: string, refundId: string): Promise<void> {
    throw new Error("Real Email API should not be called");
}