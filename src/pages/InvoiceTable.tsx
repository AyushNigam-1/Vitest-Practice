import { useState } from "react";

export interface Invoice {
    id: string;
    client: string;
    amount: number;
    status: "paid" | "pending" | "overdue";
}

interface InvoiceTableProps {
    initialInvoices: Invoice[];
    onDelete: (id: string) => void;
}

export default function InvoiceTable({
    initialInvoices,
    onDelete,
}: InvoiceTableProps) {
    const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices);

    const handleDelete = (id: string) => {
        setInvoices((prev) => prev.filter((inv) => inv.id !== id));
        onDelete(id);
    };

    if (invoices.length === 0) {
        return <p>No invoices found.</p>;
    }

    return (
        <table>
            <thead>
                <tr>
                    <th>Client</th>
                    <th>Amount</th>
                    <th>Status</th>
                    <th>Actions</th>
                </tr>
            </thead>
            <tbody>
                {invoices.map((inv) => (
                    <tr key={inv.id}>
                        <td>{inv.client}</td>
                        <td>₹{inv.amount.toLocaleString("en-IN")}</td>
                        <td>
                            <span>{inv.status}</span>
                        </td>
                        <td>
                            <button type="button" onClick={() => handleDelete(inv.id)}>
                                Delete
                            </button>
                        </td>
                    </tr>
                ))}
            </tbody>
        </table>
    );
}