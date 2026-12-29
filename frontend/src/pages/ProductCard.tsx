interface ProductCardProps {
    title: string;
    price: number;
    inStock: boolean;
    onBuy?: () => void;
}

export default function ProductCard({
    title,
    price,
    inStock,
    onBuy,
}: ProductCardProps) {
    return (
        <article>
            <h3>{title}</h3>
            <p>₹{price}</p>

            {!inStock && <span>Out of Stock</span>}

            <button type="button" disabled={!inStock} onClick={onBuy}>
                {inStock ? "Buy Now" : "Unavailable"}
            </button>
        </article>
    );
}