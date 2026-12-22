// CouponForm.tsx
import { useState } from "react";

interface CouponFormProps {
    onApply: (code: string) => void;
    onRemove?: () => void;
    isApplied: boolean;
}

export default function CouponForm({
    onApply,
    onRemove,
    isApplied,
}: CouponFormProps) {
    const [code, setCode] = useState("");

    return (
        <div>
            <label htmlFor="coupon-input">Promo Code</label>
            <input
                id="coupon-input"
                type="text"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                disabled={isApplied}
            />

            {isApplied ? (
                <button type="button" onClick={onRemove}>
                    Remove
                </button>
            ) : (
                <>
                    <button
                        type="button"
                        onClick={() => onApply(code.trim())}
                        disabled={!code.trim()}
                    >
                        Apply
                    </button>
                    <button type="button" onClick={() => setCode("")}>
                        Clear
                    </button>
                </>
            )}
        </div>
    );
}