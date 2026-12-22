export async function subscribeToNewsletter(email: string): Promise<{ ok: boolean }> {
    const res = await fetch("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email }),
    });
    return res.json();
}