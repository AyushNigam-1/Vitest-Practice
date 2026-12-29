import { useEffect, useState } from "react";

type SearchBoxProps = {
    onSearch: (query: string) => void;
    delay?: number;
};

export function SearchBox({ onSearch, delay = 300 }: SearchBoxProps) {
    const [value, setValue] = useState("");
    const [status, setStatus] = useState("");

    useEffect(() => {
        if (!value.trim()) return;

        const timer = setTimeout(() => {
            onSearch(value.trim());
            setStatus(`Searched for: ${value.trim()}`);
        }, delay);

        return () => clearTimeout(timer);
    }, [value, delay, onSearch]);

    return (
        <div>
            <label htmlFor="search-input">Search</label>
            <input
                id="search-input"
                type="search"
                value={value}
                onChange={(e) => setValue(e.target.value)}
            />
            {status && <p role="status">{status}</p>}
        </div>
    );
}