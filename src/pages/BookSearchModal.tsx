import { Modal } from "../components/Modal";
import { useCache } from "../components/CacheProvider";
import { useEffect, useState } from "react";
import { searchBooks, type Book } from "../services/bookApi";

interface BookSearchModalProps {
    open: boolean;
    onClose: () => void;
    onNavigate: (path: string) => void;
}

export default function BookSearchModal({
    open,
    onClose,
    onNavigate,
}: BookSearchModalProps) {
    const cache = useCache();
    const [query, setQuery] = useState("");
    const [debouncedQuery, setDebouncedQuery] = useState("");
    const [books, setBooks] = useState<Book[]>([]);
    const [status, setStatus] = useState<"idle" | "loading" | "error" | "done">("idle");

    useEffect(() => {
        const id = setTimeout(() => setDebouncedQuery(query.trim()), 300);
        return () => clearTimeout(id);
    }, [query]);

    useEffect(() => {
        if (!debouncedQuery) {
            setBooks([]);
            setStatus("idle");
            return;
        }

        if (cache.has(debouncedQuery)) {
            setBooks(cache.get(debouncedQuery) as Book[]);
            setStatus("done");
            return;
        }

        let cancelled = false;
        setStatus("loading");

        searchBooks(debouncedQuery)
            .then((results) => {
                if (cancelled) return;
                cache.set(debouncedQuery, results);
                setBooks(results);
                setStatus("done");
            })
            .catch(() => {
                if (cancelled) return;
                setStatus("error");
            });

        return () => {
            cancelled = true;
        };
    }, [debouncedQuery, cache]);

    return (
        <Modal open={open} onClose={onClose}>
            <label htmlFor="book-search">Search Books</label>
            <input
                id="book-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
            />

            {status === "idle" && <p>Type to search books...</p>}
            {status === "loading" && <p>Searching...</p>}
            {status === "error" && <p>Failed to search books.</p>}
            {status === "done" && books.length === 0 && <p>No books found.</p>}

            <ul>
                {books.map((book) => (
                    <li key={book.id}>
                        <button
                            type="button"
                            onClick={() => {
                                onNavigate(`/books/${book.id}`);
                                onClose();
                            }}
                        >
                            {book.title} — {book.author}
                        </button>
                    </li>
                ))}
            </ul>
        </Modal>
    );
}