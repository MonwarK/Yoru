/** "SPRING" → "Spring", "TV_SHORT" → "Tv Short". */
export function readable(value: string | null | undefined): string {
  if (!value) return "Not announced";
  return value
    .toLowerCase()
    .split("_")
    .join(" ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

const entities: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&#39;": "'",
  "&apos;": "'",
  "&nbsp;": " ",
  "&mdash;": "—",
  "&ndash;": "–",
  "&hellip;": "…",
};

/**
 * AniList descriptions contain light HTML (<br>, <i>, <b>) even with
 * asHtml:false. Convert to plain text on the server, where DOMParser
 * is not available.
 */
export function plainDescription(value: string | null | undefined): string {
  if (!value) return "A synopsis has not been provided by AniList yet.";
  return value
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;|&#\d+;/gi, (entity) => entities[entity.toLowerCase()] ?? entity)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function padEpisode(value: number): string {
  return String(value).padStart(2, "0");
}
