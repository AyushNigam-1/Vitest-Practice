import { useState } from "react";

export function usePagination(totalItems: number, pageSize: number) {
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    const [currentPage, setCurrentPage] = useState(1);

    const nextPage = () => {
        setCurrentPage((prev) => Math.min(prev + 1, totalPages));
    };

    const prevPage = () => {
        setCurrentPage((prev) => Math.max(prev - 1, 1));
    };

    const goToPage = (page: number) => {
        const clamped = Math.max(1, Math.min(page, totalPages));
        setCurrentPage(clamped);
    };

    const reset = () => setCurrentPage(1);

    return { currentPage, totalPages, nextPage, prevPage, goToPage, reset };
}