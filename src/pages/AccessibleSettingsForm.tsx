import { useState } from "react";

interface AccessibleSettingsFormProps {
    onSave: (data: {
        displayName: string;
        emailNotifications: boolean;
        avatarName: string | null;
    }) => void;
}

export default function AccessibleSettingsForm({
    onSave,
}: AccessibleSettingsFormProps) {
    const [displayName, setDisplayName] = useState("");
    const [emailNotifications, setEmailNotifications] = useState(false);
    const [avatar, setAvatar] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [showHelp, setShowHelp] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!displayName.trim()) {
            setError("Display name is required");
            return;
        }
        setError(null);
        onSave({
            displayName: displayName.trim(),
            emailNotifications,
            avatarName: avatar ? avatar.name : null,
        });
    };

    return (
        <section>
            <h2>Account Settings</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label htmlFor="display-name">Display Name</label>
                    <input
                        id="display-name"
                        type="text"
                        value={displayName}
                        aria-invalid={error ? "true" : "false"}
                        onChange={(e) => {
                            setDisplayName(e.target.value);
                            if (error) setError(null);
                        }}
                    />
                    {error && <p role="alert">{error}</p>}
                </div>

                <div>
                    <input
                        id="email-notifications"
                        type="checkbox"
                        checked={emailNotifications}
                        onChange={(e) => setEmailNotifications(e.target.checked)}
                    />
                    <label htmlFor="email-notifications">Enable Email Notifications</label>
                </div>

                <div>
                    <label htmlFor="avatar-upload">Upload Avatar</label>
                    <input
                        id="avatar-upload"
                        type="file"
                        accept="image/*"
                        onChange={(e) => setAvatar(e.target.files?.[0] ?? null)}
                    />
                    {avatar && <p>Selected file: {avatar.name}</p>}
                </div>

                <button type="submit">Save Settings</button>
            </form>

            <div>
                <button
                    type="button"
                    aria-expanded={showHelp}
                    onClick={() => setShowHelp((prev) => !prev)}
                >
                    Privacy FAQ
                </button>
                {showHelp && (
                    <p>Your display name is visible to other workspace members.</p>
                )}
            </div>
        </section>
    );
}