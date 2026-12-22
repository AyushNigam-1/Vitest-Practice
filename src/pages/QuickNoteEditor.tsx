
import { useRef, useState } from "react";

interface QuickNoteEditorProps {
    initialText: string;
    onSave: (text: string) => void;
}

export default function QuickNoteEditor({
    initialText,
    onSave,
}: QuickNoteEditorProps) {
    const [isEditing, setIsEditing] = useState(false);
    const [attachment, setAttachment] = useState<File | null>(null);
    const editorRef = useRef<HTMLParagraphElement>(null);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLParagraphElement>) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            onSave(editorRef.current?.innerText ?? "");
            setIsEditing(false);
        } else if (e.key === "Escape") {
            if (editorRef.current) {
                editorRef.current.innerText = initialText;
            }
            setIsEditing(false);
        }
    };

    return (
        <div>
            <p
                ref={editorRef}
                data-testid="note-content"
                contentEditable={isEditing}
                suppressContentEditableWarning
                onKeyDown={handleKeyDown}
            >
                {initialText}
            </p>

            {!isEditing && (
                <button type="button" onClick={() => setIsEditing(true)}>
                    Edit
                </button>
            )}

            <label htmlFor="note-file">Attach File</label>
            <input
                id="note-file"
                type="file"
                onClick={(e) => {
                    e.currentTarget.value = "";
                }}
                onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setAttachment(file);
                }}
            />

            {attachment && (
                <div>
                    <span>{attachment.name}</span>
                    <button type="button" onClick={() => setAttachment(null)}>
                        Remove Attachment
                    </button>
                </div>
            )}
        </div>
    );
}