export interface ApiKey {
    id: string;
    name: string;
    value: string;
}

export async function fetchKeys(): Promise<ApiKey[]> {
    const res = await fetch("/api/keys");
    return res.json();
}

export async function createKey(name: string): Promise<ApiKey> {
    const res = await fetch("/api/keys", {
        method: "POST",
        body: JSON.stringify({ name }),
    });
    return res.json();
}   