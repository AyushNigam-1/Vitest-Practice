import { usePagination } from "./usePagination";
import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { render, renderHook, screen } from "@testing-library/react";
import { act } from "react";

describe("usePagination", () => {

    it("initializes at page 1 and calculates totalPages", async () => {
        const { result } = renderHook(() => usePagination(25, 10))

        expect(result.current.totalPages).toBe(3);
        expect(result.current.currentPage).toBe(1);
    });

    it("navigates forward and backward without going out of bounds", async () => {
        const { result } = renderHook(() => usePagination(25, 10))

        act(() => {
            result.current.prevPage()
        })

        expect(result.current.currentPage).toBe(1);

        act(() => {
            result.current.nextPage();
            result.current.nextPage();
            result.current.nextPage();
        });

        expect(result.current.currentPage).toBe(3);
    });

    it("jumps to a clamped page with goToPage and resets to 1", async () => {
        const { result } = renderHook(() => usePagination(25, 10))
        act(() => {
            result.current.goToPage(99)
        })
        expect(result.current.currentPage).toBe(3);

        act(() => {
            result.current.goToPage(-5)
        })
        expect(result.current.currentPage).toBe(1);

        act(() => {
            result.current.goToPage(-5)
        })
        expect(result.current.currentPage).toBe(1);

        act(() => {
            result.current.goToPage(2)
        })
        expect(result.current.currentPage).toBe(2);

        act(() => {
            result.current.reset()
        })
        expect(result.current.currentPage).toBe(1);
    });
});

