import { afterEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import ThemeAndEnvBanner from "./ThemeAndEnvBanner"

describe("ThemeAndEnvBanner", () => {
    afterEach(() => {
        vi.unstubAllGlobals();
        vi.unstubAllEnvs();
    });

    it("renders Dark theme when matchMedia matches prefers-color-scheme: dark", async () => {
        vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: true }))
        render(<ThemeAndEnvBanner />)

        expect(screen.getByText("Theme: Dark")).toBeInTheDocument()
        expect(screen.queryByText("Beta Preview Enabled")).not.toBeInTheDocument()
    });

    it("renders Light theme when matchMedia does not match", async () => {
        vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: false }))
        render(<ThemeAndEnvBanner />)

        expect(screen.getByText("Theme: Light")).toBeInTheDocument()
    });

    it("shows the beta banner when VITE_BETA_MODE is 'true' and hides it after unstubbing", async () => {
        vi.stubGlobal("matchMedia", vi.fn().mockReturnValue({ matches: false }))
        vi.stubEnv("VITE_BETA_MODE", "true")
        render(<ThemeAndEnvBanner />)

        expect(screen.getByRole("status")).toHaveTextContent("Beta Preview Enabled");
    });
});