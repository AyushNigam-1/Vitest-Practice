import { useState } from "react";
import { Modal } from "../components/Modal";
import { notify } from "../components/notify";
import { submitTicket } from "../services/ticketApi";
import { useUser } from "./UserContext";

export interface SupportTicketModalProps {
    open: boolean;
    isPremium: boolean;
    onClose: () => void;
}

export default function SupportTicketModal({
    open,
    isPremium,
    onClose,
}: SupportTicketModalProps) {
    const { email } = useUser();
    const [subject, setSubject] = useState("");
    const [priority, setPriority] = useState(
        () => localStorage.getItem("defaultTicketPriority") || "normal"
    );
    const [file, setFile] = useState<File | null>(null);
    const [createdTicketId, setCreatedTicketId] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const handlePriorityChange = (value: string) => {
        setPriority(value);
        localStorage.setItem("defaultTicketPriority", value);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const res = await submitTicket({
                subject: subject.trim(),
                priority,
                attachmentName: file?.name,
            });
            setCreatedTicketId(res.id);
            notify.success("Ticket submitted!");
        } catch (err: any) {
            notify.error(err?.message || "Failed to submit ticket.");
        }
    };

    const handleCopyId = async () => {
        if (!createdTicketId) return;
        await navigator.clipboard.writeText(createdTicketId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <Modal open={open} onClose={onClose}>
            <h2>New Support Ticket</h2>
            <p>Signed in as {email}</p>

            {isPremium && <span>Priority Support</span>}

            {createdTicketId ? (
                <div>
                    <p>Ticket ID: {createdTicketId}</p>
                    <button type="button" onClick={handleCopyId}>
                        {copied ? "Copied!" : "Copy Ticket ID"}
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit}>
                    <label htmlFor="ticket-subject">Subject</label>
                    <input
                        id="ticket-subject"
                        type="text"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Escape") onClose();
                        }}
                    />

                    <label htmlFor="ticket-priority">Priority</label>
                    <select
                        id="ticket-priority"
                        value={priority}
                        onChange={(e) => handlePriorityChange(e.target.value)}
                    >
                        <option value="low">Low</option>
                        <option value="normal">Normal</option>
                        <option value="high">High</option>
                    </select>

                    <label htmlFor="ticket-file">Attach Screenshot</label>
                    <input
                        id="ticket-file"
                        type="file"
                        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    />

                    {file && (
                        <div>
                            <span>{file.name}</span>
                            <button type="button" onClick={() => setFile(null)}>
                                Remove File
                            </button>
                        </div>
                    )}

                    <button type="submit" disabled={!subject.trim()}>
                        Submit Ticket
                    </button>
                    <button type="button" onClick={() => setSubject("")}>
                        Clear
                    </button>
                </form>
            )}
        </Modal>
    );
}