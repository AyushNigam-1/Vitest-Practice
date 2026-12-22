export const api = {
    get: async (url: string): Promise<any> => {
        const res = await fetch(url);
        return res.json();
    },
    post: async (url: string): Promise<any> => {
        const res = await fetch(url, { method: "POST" });
        return res.json();
    },
    delete: async (url: string): Promise<void> => {
        await fetch(url, { method: "DELETE" });
    },
};