export interface TicketResponse {
    id: string;
    status: "open" | "queued";
}

export async function submitTicket(payload: {
    subject: string;
    priority: string;
    attachmentName?: string;
}): Promise<TicketResponse> {
    const res = await fetch("/api/tickets", {
        method: "POST",
        body: JSON.stringify(payload),
    });
    return res.json();
}