import { afterEach, describe, expect, it, vi } from "vitest";
import { checkoutItem } from "./checkoutService";

const mockGetStock = vi.fn()
const mockDecrementStock = vi.fn()
const mockChargeStock = vi.fn()

function createMockDeps() {
    return {
        inventory: {
            getStock: mockGetStock,
            decrementStock: mockDecrementStock,
        },
        payment: {
            charge: mockChargeStock,
        },
    };
}

describe("checkoutItem", () => {

    afterEach(() => vi.clearAllMocks())

    it.each([0, -2, 1.5])("should fail with invalid qty value %s", async (qty) => {
        const checkout = checkoutItem(createMockDeps(), { userId: "1", itemId: "1", qty, unitPrice: 200, coupon: "abr" })
        await expect(checkout).rejects.toThrow("Quantity must be a positive integer")
        expect(mockGetStock).not.toHaveBeenCalled()
        expect(mockChargeStock).not.toHaveBeenCalled()
    });

    it("should return out of stock error with higher qty then available", async () => {
        mockGetStock.mockResolvedValue(2)
        const checkout = checkoutItem(createMockDeps(), { userId: "1", itemId: "1", qty: 5, unitPrice: 200, coupon: "abr" })
        await expect(checkout).rejects.toThrow("Item 1 is out of stock")

        expect(mockDecrementStock).not.toHaveBeenCalled()
        expect(mockChargeStock).not.toHaveBeenCalled()
    });

    it("should return expected result error with valid request", async () => {
        mockChargeStock.mockResolvedValue({ txId: "123" })
        mockGetStock.mockResolvedValue(5)

        const checkout = await checkoutItem(createMockDeps(), { userId: "1", itemId: "1", qty: 3, unitPrice: 100, coupon: "SAVE20" })
        expect(checkout).toEqual({ txId: "123", total: 240 })

        expect(mockDecrementStock).toHaveBeenCalledWith("1", 3)
    });

    it("should decline the payment on card failure", async () => {
        mockChargeStock.mockRejectedValueOnce(new Error("Card declined"))
        mockGetStock.mockResolvedValue(5)

        const checkout = checkoutItem(createMockDeps(), { userId: "1", itemId: "1", qty: 5, unitPrice: 200, coupon: "abr" })
        await expect(checkout).rejects.toThrow("Card declined")

        expect(mockDecrementStock).not.toHaveBeenCalled()
    });
});