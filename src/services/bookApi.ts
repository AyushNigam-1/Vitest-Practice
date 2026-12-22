export interface Book {
    id: string;
    title: string;
    author: string;
}

export async function searchBooks(query: string): Promise<Book[]> {
    const res = await fetch(`/api/books?q=${encodeURIComponent(query)}`);
    return res.json();
}