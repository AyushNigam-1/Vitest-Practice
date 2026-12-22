export async function fetchEpisodeAudio(episodeId: string): Promise<Blob> {
    const res = await fetch(`/api/episodes/${episodeId}/audio`);
    return res.blob();
}