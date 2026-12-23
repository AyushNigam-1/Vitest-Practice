import TrialBanner from "./TrialBanner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";


describe("TrialBanner", () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });
    const EXPIRY_DATE = "2026-06-15T00:00:00Z";

    it("shows remaining days when the trial is active", async () => {

        vi.setSystemTime(new Date("2026-06-10T00:00:00Z"))
        render(<TrialBanner expiresAt={EXPIRY_DATE} onContinue={vi.fn()} />)

        expect(screen.getByText("5 days left in your trial")).toBeInTheDocument()

        expect(screen.getByRole("button", { name: "Continue Trial" })).not.toBeDisabled();
    });

    it("shows 'Your trial expires today' on the expiry date", async () => {
        vi.setSystemTime(new Date("2026-06-15T00:00:00Z"))

        render(<TrialBanner expiresAt={EXPIRY_DATE} onContinue={vi.fn()} />)

        expect(screen.getByText("Your trial expires today")).toBeInTheDocument()

        expect(screen.getByRole("button", { name: "Continue Trial" })).toBeEnabled();
    });

    it("shows 'Trial expired' and disables Continue Trial after expiry", async () => {

        vi.setSystemTime(new Date("2026-06-16T00:00:00Z"))

        render(<TrialBanner expiresAt={EXPIRY_DATE} onContinue={vi.fn()} />)

        expect(screen.getByText("Trial expired")).toBeInTheDocument()

        expect(screen.getByRole("button", { name: "Continue Trial" })).toBeDisabled();

    });
});