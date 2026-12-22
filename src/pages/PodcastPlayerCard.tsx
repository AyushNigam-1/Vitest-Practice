import { useRef, useState } from "react";
import { fetchEpisodeAudio } from "../services/audioApi";

interface PodcastPlayerCardProps {
    episodeId: string;
    title: string;
}

export default function PodcastPlayerCard({
    episodeId,
    title,
}: PodcastPlayerCardProps) {
    const [isLoading, setIsLoading] = useState(false);
    const [isPlaying, setIsPlaying] = useState(false);
    const [audioUrl, setAudioUrl] = useState<string | null>(null);
    const audioRef = useRef<HTMLAudioElement>(null);

    const handleToggle = async () => {
        if (isPlaying) {
            audioRef.current?.pause();
            setIsPlaying(false);
            return;
        }

        if (audioUrl) {
            await audioRef.current?.play();
            setIsPlaying(true);
            return;
        }

        setIsLoading(true);
        try {
            const blob = await fetchEpisodeAudio(episodeId);
            const url = URL.createObjectURL(blob);
            setAudioUrl(url);
            if (audioRef.current) {
                audioRef.current.src = url;
                await audioRef.current.play();
            }
            setIsPlaying(true);
        } catch (err) {
            console.error("Failed to load audio:", err);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <article>
            <h3>{title}</h3>
            <audio ref={audioRef} />
            <button
                type="button"
                disabled={isLoading}
                aria-label={isPlaying ? "Pause" : "Play"}
                onClick={handleToggle}
            >
                {isLoading ? "Loading..." : isPlaying ? "Pause" : "Play"}
            </button>
        </article>
    );
}