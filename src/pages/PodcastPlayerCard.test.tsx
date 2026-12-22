import { describe, expect, it, vi, beforeAll, beforeEach, afterEach } from "vitest";
import PodcastPlayerCard from "./PodcastPlayerCard";
import userEvent from "@testing-library/user-event";
import { fetchEpisodeAudio } from "../services/audioApi";
import { act, render, screen, waitFor } from "@testing-library/react";

vi.mock("../services/audioApi", () => ({
    fetchEpisodeAudio: vi.fn(),
}));

describe("PodcastPlayerCard", () => {
    let playMock: ReturnType<typeof vi.spyOn>;
    let pauseMock: ReturnType<typeof vi.spyOn>;

    beforeAll(() => {
        URL.createObjectURL = vi.fn(() => "blob:mock-url");
    });

    beforeEach(() => {
        playMock = vi
            .spyOn(window.HTMLMediaElement.prototype, "play")
            .mockResolvedValue(undefined);
        pauseMock = vi
            .spyOn(window.HTMLMediaElement.prototype, "pause")
            .mockImplementation(() => { });
    });

    afterEach(() => {
        playMock.mockRestore();
        pauseMock.mockRestore();
    });

    it("shows loading state while fetch is pending and plays once resolved", async () => {
        let resolveAudio!: (blob: Blob) => void;
        const pendingPromise = new Promise<Blob>((resolve) => {
            resolveAudio = resolve;
        });
        vi.mocked(fetchEpisodeAudio).mockReturnValueOnce(pendingPromise);

        const user = userEvent.setup();
        render(<PodcastPlayerCard episodeId="1" title="Test Episode" />);

        const button = screen.getByRole("button", { name: "Play" });
        await user.click(button);

        expect(button).toBeDisabled();
        expect(button).toHaveTextContent("Loading...");

        await act(async () => {
            resolveAudio(new Blob(["audio-data"]));
        });

        expect(button).toBeEnabled();
        expect(button).toHaveAttribute("aria-label", "Pause");
        expect(playMock).toHaveBeenCalledTimes(1);
    });

    it("pauses and resumes without re-fetching audio", async () => {
        vi.mocked(fetchEpisodeAudio).mockResolvedValueOnce(
            new Blob(["audio-data"])
        );

        const user = userEvent.setup();
        render(<PodcastPlayerCard episodeId="1" title="Test Episode" />);
        const button = screen.getByRole("button", { name: "Play" });

        await user.click(button);

        await waitFor(() => {
            expect(button).toHaveAttribute("aria-label", "Pause");
        });

        await user.click(button);
        expect(pauseMock).toHaveBeenCalledTimes(1);
        expect(button).toHaveAttribute("aria-label", "Play");

        await user.click(button);
        expect(playMock).toHaveBeenCalledTimes(2);
        expect(fetchEpisodeAudio).toHaveBeenCalledTimes(1);
    });

    it("logs error and resets button when fetch fails", async () => {
        vi.mocked(fetchEpisodeAudio).mockRejectedValueOnce(
            new Error("Network error")
        );
        const errorSpy = vi.spyOn(console, "error").mockImplementation(() => { });

        try {
            const user = userEvent.setup();
            render(<PodcastPlayerCard episodeId="1" title="Test Episode" />);
            const button = screen.getByRole("button", { name: "Play" });

            await user.click(button);

            await waitFor(() => {
                expect(errorSpy).toHaveBeenCalledWith(
                    "Failed to load audio:",
                    expect.any(Error)
                );
            });

            expect(button).toBeEnabled();
            expect(button).toHaveAttribute("aria-label", "Play");
        } finally {
            errorSpy.mockRestore();
        }
    });
});