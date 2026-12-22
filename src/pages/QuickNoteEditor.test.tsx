import QuickNoteEditor from "./QuickNoteEditor";
import { describe, expect, it, vi } from "vitest";
import userEvent from "@testing-library/user-event";
import { fireEvent, render, screen } from "@testing-library/react";

describe("QuickNoteEditor", () => {
    const onSave = vi.fn()

    it("Save on Enter (and ignore Shift+Enter)", async () => {
        const user = userEvent.setup()

        render(<QuickNoteEditor initialText="Test" onSave={onSave} />);
        await user.click(screen.getByRole("button", { name: "Edit" }))
        const editor = screen.getByText("Test")
        expect(editor).toHaveAttribute("contenteditable", "true")

        editor.innerText = "Updated note"

        fireEvent.keyDown(editor, { key: "Enter", shiftKey: true })
        expect(onSave).not.toHaveBeenCalled()

        fireEvent.keyDown(editor, { key: "Enter" })
        expect(onSave).toHaveBeenCalledWith("Updated note")
    });

    it("Cancel on Escape", async () => {
        const user = userEvent.setup()

        render(<QuickNoteEditor initialText="Test" onSave={onSave} />);
        await user.click(screen.getByRole("button", { name: "Edit" }))
        const editor = screen.getByText("Test")
        fireEvent.keyDown(editor, { key: "Escape" })

        expect(onSave).not.toHaveBeenCalled()
        expect(screen.getByRole("button", { name: "Edit" })).toBeInTheDocument()

    });

    it("Upload and remove an attachment:", async () => {

        render(<QuickNoteEditor initialText="Test" onSave={onSave} />);
        const file = new File(["hello"], "notes.pdf", { type: "application/pdf" })
        fireEvent.change(screen.getByLabelText("Attach File"), { target: { files: [file] } })

        expect(screen.getByText("notes.pdf")).toBeInTheDocument()
        fireEvent.click(screen.getByRole("button", { name: "Remove Attachment" }))
        expect(screen.queryByText("notes.pdf")).not.toBeInTheDocument()

    });

    it("Reset file input value on click", async () => {

        render(<QuickNoteEditor initialText="Test" onSave={onSave} />);
        const fileInput = screen.getByLabelText("Attach File")

        Object.defineProperty(fileInput, "value", { writable: true, value: "C:\\fakepath\\notes.pdf" })
        fireEvent.click(fileInput)
        expect(fileInput).toHaveValue("")

    });
});