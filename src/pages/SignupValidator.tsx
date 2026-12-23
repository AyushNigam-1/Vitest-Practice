import { useState } from "react";

export type UserRole = "admin" | "editor" | "viewer";

interface SignupValidatorProps {
    role: UserRole;
    onSubmit: (data: { username: string; password: string }) => void;
}

function validatePassword(password: string): string | null {
    if (!password) return "Password is required";
    if (password.length < 8) return "Password must be at least 8 characters";
    if (!/[A-Z]/.test(password)) return "Password must contain an uppercase letter";
    if (!/[0-9]/.test(password)) return "Password must contain a number";
    if (/\s/.test(password)) return "Password cannot contain spaces";
    return null;
}

export default function SignupValidator({
    role,
    onSubmit,
}: SignupValidatorProps) {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const validationError = validatePassword(password);
        if (validationError) {
            setError(validationError);
            return;
        }
        setError(null);
        onSubmit({ username: username.trim(), password });
    };

    return (
        <section>
            <h2>Create Account</h2>

            <div>
                {role === "admin" && <button type="button">Manage Users</button>}
                {(role === "admin" || role === "editor") && (
                    <button type="button">Edit Content</button>
                )}
                {role === "viewer" && <p>Read-only access</p>}
            </div>

            <form onSubmit={handleSubmit}>
                <label htmlFor="username">Username</label>
                <input
                    id="username"
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                />

                <label htmlFor="password">Password</label>
                <input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />

                {error && <p role="alert">{error}</p>}

                <button type="submit">Sign Up</button>
            </form>
        </section>
    );
}