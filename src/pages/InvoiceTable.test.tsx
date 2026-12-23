import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import InvoiceTable, { type Invoice } from "./InvoiceTable";
import { render, screen, within } from "@testing-library/react";

const sampleInvoices: Invoice[] = [
    { id: "inv-1", client: "Acme Corp", amount: 5000, status: "paid" },
    { id: "inv-2", client: "Globex", amount: 12000, status: "pending" },
    { id: "inv-3", client: "Initech", amount: 8500, status: "overdue" },
];

describe("InvoiceTable", () => {

    it("renders the header row and all invoice rows", async () => {
        render(<InvoiceTable initialInvoices={sampleInvoices} onDelete={vi.fn()} />);

        expect(screen.getAllByRole("row")).toHaveLength(4);
        expect(screen.getAllByRole("button", { name: "Delete" })).toHaveLength(3);
    });

    it("deletes only the targeted invoice using within()", async () => {
        const user = userEvent.setup()
        const onDelete = vi.fn()

        render(<InvoiceTable initialInvoices={sampleInvoices} onDelete={onDelete} />);
        let row = within(screen.getByRole("row", { name: /Globex/i }))

        expect(row.getByText("pending")).toBeInTheDocument()

        await user.click(row.getByRole("button", { name: "Delete" }))

        expect(onDelete).toHaveBeenCalledWith("inv-2")
        expect(screen.queryByRole("row", { name: /Globex/i })).not.toBeInTheDocument()

        expect(screen.getAllByRole("row")).toHaveLength(3);
    });

    it("shows empty state after deleting the last remaining invoice", async () => {
        const user = userEvent.setup()
        const onDelete = vi.fn()

        render(<InvoiceTable initialInvoices={[sampleInvoices[0]]} onDelete={onDelete} />);

        await user.click(screen.getByRole("button", { name: "Delete" }))

        expect(onDelete).toHaveBeenCalledWith("inv-1")

        expect(screen.getByText("No invoices found.")).toBeInTheDocument()

        expect(screen.queryByRole("table")).not.toBeInTheDocument()

    });

});