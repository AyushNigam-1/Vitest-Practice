export default function ThemeAndEnvBanner() {
    const prefersDark =
        typeof window !== "undefined" &&
        typeof window.matchMedia === "function" &&
        window.matchMedia("(prefers-color-scheme: dark)").matches;

    const isBeta = import.meta.env.VITE_BETA_MODE === "true";

    return (
        <header>
            <p>Theme: {prefersDark ? "Dark" : "Light"}</p>
            {isBeta && <span role="status">Beta Preview Enabled</span>}
        </header>
    );
}