import BookSearchModal from "./BookSearchModal";
import { describe, expect, it, vi } from "vitest";
import { searchBooks, type Book } from "../services/bookApi";
import userEvent from "@testing-library/user-event";
import { render, screen } from "@testing-library/react";
import { CacheProvider } from "../components/CacheProvider";

vi.mock("../services/bookApi", () => ({
    searchBooks: vi.fn()
}))

vi.mock("./Modal", () => ({
    Modal: ({ open, children }: { open: boolean; children: React.ReactNode }) =>
        open ? <div>{children}</div> : null,
}));

const createMockBook = (overrides: Partial<Book> = {}): Book => ({
    id: "book-1",
    title: "Default Title",
    author: "Default Author",
    ...overrides,
});

const renderModal = (
    props: Partial<React.ComponentProps<typeof BookSearchModal>> = {}
) => {
    const defaultProps = {
        open: true,
        onClose: vi.fn(),
        onNavigate: vi.fn(),
        ...props,
    };

    return {
        ...render(
            <CacheProvider cache={new Map()}>
                <BookSearchModal {...defaultProps} />
            </CacheProvider>
        ),
        ...defaultProps,
    };
};

describe("BookSearchModal", () => {

    it("renders empty initial state when open", () => {
        renderModal();

        expect(screen.getByText("Type to search books...")).toBeInTheDocument();
    });

    it("renders matching books after debounced search", async () => {
        vi.mocked(searchBooks).mockResolvedValueOnce([
            createMockBook({ id: "b1", title: "Clean Code" }),
        ]);

        const user = userEvent.setup();
        renderModal();

        await user.type(screen.getByLabelText("Search Books"), "clean");

        expect(
            await screen.findByText(/Clean Code/i, {}, { timeout: 1000 })
        ).toBeInTheDocument();
        expect(searchBooks).toHaveBeenCalledWith("clean");
    });

    it("renders empty results state when no books match", async () => {
        vi.mocked(searchBooks).mockResolvedValueOnce([]);

        const user = userEvent.setup();
        renderModal();

        await user.type(screen.getByLabelText("Search Books"), "unknown");

        expect(
            await screen.findByText("No books found.", {}, { timeout: 1000 })
        ).toBeInTheDocument();
    });

    it("renders error state when search fails", async () => {
        vi.mocked(searchBooks).mockRejectedValueOnce(new Error("500"));

        const user = userEvent.setup();
        renderModal();

        await user.type(screen.getByLabelText("Search Books"), "crash");

        expect(
            await screen.findByText("Failed to search books.", {}, { timeout: 1000 })
        ).toBeInTheDocument();
    });

    it("navigates and closes modal when a book is clicked", async () => {
        vi.mocked(searchBooks).mockResolvedValueOnce([
            createMockBook({ id: "42", title: "Dune", author: "Frank Herbert" }),
        ]);

        const user = userEvent.setup();
        const { onNavigate, onClose } = renderModal();

        await user.type(screen.getByLabelText("Search Books"), "dune");

        const bookBtn = await screen.findByRole(
            "button",
            { name: /Dune/i },
            { timeout: 1000 }
        );
        await user.click(bookBtn);

        expect(onNavigate).toHaveBeenCalledWith("/books/42");
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});