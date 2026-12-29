import { useCallback, useEffect, useState } from "react";

type User = {
    id: number;
    name: string;
    role: string;
};

export function UserList() {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchUsers = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetch("/api/users");
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }
            const data: User[] = await res.json();
            setUsers(data);
        } catch {
            setError("Failed to load users");
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchUsers();
    }, [fetchUsers]);

    if (loading) return <p role="status">Loading users...</p>;

    if (error) {
        return (
            <div>
                <p role="alert">{error}</p>
                <button onClick={fetchUsers}>Retry</button>
            </div>
        );
    }

    if (users.length === 0) return <p>No users found</p>;

    return (
        <ul>
            {users.map((u) => (
                <li key={u.id}>
                    {u.name} ({u.role})
                </li>
            ))}
        </ul>
    );
}