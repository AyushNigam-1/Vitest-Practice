import { SearchBox } from "./SearchBox";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { act } from "react";

describe("SearchBox", () => {

    afterEach(() => {
        vi.useRealTimers()
    })

    it("debounces search input and calls onSearch once", async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });

        const onSearch = vi.fn();
        const user = userEvent.setup(
            { advanceTimers: vi.advanceTimersByTime }
        )
        render(<SearchBox onSearch={onSearch} delay={300} />);
        await user.type(screen.getByLabelText("Search"), "react");
        expect(onSearch).not.toHaveBeenCalled()
        vi.advanceTimersByTime(300);

        expect(onSearch).toHaveBeenCalledTimes(1);
        expect(onSearch).toHaveBeenCalledWith("react");
        expect(await screen.findByRole("status")).toHaveTextContent("Searched for: react");
    });

    it("does not call onSearch for whitespace-only input", async () => {
        vi.useFakeTimers({ shouldAdvanceTime: true });

        const onSearch = vi.fn();
        const user = userEvent.setup(
            { advanceTimers: vi.advanceTimersByTime }
        )
        render(<SearchBox onSearch={onSearch} delay={300} />);

        await user.type(screen.getByLabelText("Search"), " ");
        vi.advanceTimersByTime(300);

        expect(onSearch).not.toHaveBeenCalled();
    });
});