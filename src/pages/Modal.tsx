interface ModalProps {
    open: boolean;
    onClose: () => void;
    children: React.ReactNode;
}

export function Modal({ open, onClose, children }: ModalProps) {
    if (!open) return null;
    return (
        <div role="dialog" aria-modal="true">
            <button type="button" onClick={onClose}>
                Close
            </button>
            {children}
        </div>
    );
}