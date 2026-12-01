/** The title and episode an embedded player says it is showing. */
export type EmbedEpisode = { animeId: number; episode: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPositiveInteger(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value > 0;
}

/**
 * Read the AniList title and episode from a player's `postMessage`, or `null`
 * when the message doesn't carry them. The data is untrusted: callers must
 * also check the message came from the embed's origin.
 *
 * Known formats:
 * - VidRift: `{ type: "vidrift:<event>", anilist: { id, episode }, … }`, sent
 *   on player events (play, pause, time updates).
 */
export function parseEmbedEpisode(data: unknown): EmbedEpisode | null {
  if (!isRecord(data) || typeof data.type !== "string") return null;

  if (data.type.startsWith("vidrift:")) {
    const anilist = data.anilist;
    if (!isRecord(anilist) || !isPositiveInteger(anilist.id) || !isPositiveInteger(anilist.episode)) return null;
    return { animeId: anilist.id, episode: anilist.episode };
  }

  return null;
}
