/**
 * Servers for the embedded player on the watch page. Each button swaps the
 * player to that server's link. Each needs a unique `id`, a `label` for the button,
 * and an https embed URL (the provider's player page, not a watch page). * `animeId` (AniList ID) and `episode` are passed in for links that differ per
 * episode. Only add players you're allowed to embed. The examples are the
 * Blender Foundation's official uploads of its open movies (CC BY), via
 * YouTube's privacy-enhanced embed domain, and are the same for every episode.
 */
export type EmbedSource = { id: string; label: string; url: string };

export function getEmbedSources(
  animeId: number,
  episode: number,
): EmbedSource[] {
  return [
    {
      id: "vidrift",
      label: "VidRift",
      url: `https://embed.vidrift.net/embed/anilist/${animeId}/${episode}`,
    },
    {
      id: "justplay",
      label: "JustPlay",
      url: `https://justplay.boo/embed/?ani=${animeId}&ep=${episode}&lang=sub`,
    },
    {
      id: "aniflow",
      label: "AniFlow",
      url: `https://api.aniflow.cc/embed/ani/${animeId}/${episode}/sub`,
    },
    {
      id: "kuroko",
      label: "Kuroko",
      url: `https://kuroko.cc/embed/ani/${animeId}/${episode}/sub`,
    },
    {
      id: "animeembed",
      label: "AnimeEmbed",
      url: `https://animeembed.com/embed/ani/${animeId}/${episode}`,
    },
  ];
}
