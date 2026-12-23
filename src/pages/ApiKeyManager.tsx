import { notify } from "../components/notify";
import { useEffect, useState } from "react";
import { createKey, fetchKeys, type ApiKey } from "../services/keyApi";

export default function ApiKeyManager() {
    const [keys, setKeys] = useState<ApiKey[]>([]);
    const [loading, setLoading] = useState(true);
    const [keyName, setKeyName] = useState("");
    const [copiedId, setCopiedId] = useState<string | null>(null);
    const [isOffline, setIsOffline] = useState(false);

    useEffect(() => {
        fetchKeys()
            .then((data) => setKeys(data))
            .finally(() => setLoading(false));
    }, []);

    useEffect(() => {
        const handleOffline = () => setIsOffline(true);
        window.addEventListener("offline", handleOffline);
        return () => window.removeEventListener("offline", handleOffline);
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const newKey = await createKey(keyName.trim());
            setKeys((prev) => [...prev, newKey]);
            setKeyName("");
            notify.success("Key created");
        } catch (err: any) {
            notify.error(err?.message || "Failed to create key");
        }
    };

    const handleCopy = async (key: ApiKey) => {
        await navigator.clipboard.writeText(key.value);
        setCopiedId(key.id);
        setTimeout(() => setCopiedId(null), 2000);
    };

    return (
        <section>
            <h2>API Keys</h2>

            {isOffline && <p role="alert">You are offline</p>}

            <form onSubmit={handleCreate}>
                <label htmlFor="key-name">Key Name</label>
                <input
                    id="key-name"
                    type="text"
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                />
                <button type="submit" disabled={!keyName.trim()}>
                    Create Key
                </button>
            </form>

            {loading ? (
                <p>Loading keys...</p>
            ) : (
                <ul>
                    {keys.map((key) => (
                        <li key={key.id}>
                            <span>{key.name}</span>
                            <button type="button" onClick={() => handleCopy(key)}>
                                {copiedId === key.id ? "Copied!" : `Copy ${key.name}`}
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}