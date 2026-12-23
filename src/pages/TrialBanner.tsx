interface TrialBannerProps {
    expiresAt: string;
    onContinue: () => void;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

export default function TrialBanner({
    expiresAt,
    onContinue,
}: TrialBannerProps) {
    const now = new Date();
    const expiry = new Date(expiresAt);
    const diffDays = Math.ceil((expiry.getTime() - now.getTime()) / MS_PER_DAY);

    const isExpired = diffDays < 0;

    let message: string;
    if (isExpired) {
        message = "Trial expired";
    } else if (diffDays === 0) {
        message = "Your trial expires today";
    } else {
        message = `${diffDays} ${diffDays === 1 ? "day" : "days"} left in your trial`;
    }

    return (
        <aside role="status">
            <p>{message}</p>
            <button type="button" onClick={onContinue} disabled={isExpired}>
                Continue Trial
            </button>
        </aside>
    );
}