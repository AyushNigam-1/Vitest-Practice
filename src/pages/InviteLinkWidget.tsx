import { useState } from "react";

interface InviteLinkWidgetProps {
    workspaceId: string;
}

export default function InviteLinkWidget({
    workspaceId,
}: InviteLinkWidgetProps) {
    const [role, setRole] = useState<string>(
        () => localStorage.getItem("defaultInviteRole") || "viewer"
    );
    const [copied, setCopied] = useState(false);

    const inviteUrl = `${window.location.origin}/join/${workspaceId}?role=${role}`;

    const handleRoleChange = (newRole: string) => {
        setRole(newRole);
        localStorage.setItem("defaultInviteRole", newRole);
    };

    const handleCopy = async () => {
        await navigator.clipboard.writeText(inviteUrl);
        setCopied(true);
        setTimeout(() => {
            setCopied(false);
        }, 2000);
    };

    return (
        <div>
            <label htmlFor="invite-role">Default Role</label>
            <select
                id="invite-role"
                value={role}
                onChange={(e) => handleRoleChange(e.target.value)}
            >
                <option value="viewer">Viewer</option>
                <option value="editor">Editor</option>
                <option value="admin">Admin</option>
            </select>

            <input
                aria-label="Invite URL"
                type="text"
                readOnly
                value={inviteUrl}
            />

            <button type="button" onClick={handleCopy}>
                {copied ? "Copied!" : "Copy Link"}
            </button>
        </div>
    );
}