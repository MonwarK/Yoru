/** Shared display helpers for people and activity (no server or client APIs). */

import { safeAvatarUrl } from "./avatar/avatar";

/** Profile columns `toPersonCard` needs. */
export const PERSON_FIELDS = "id, handle, display_name, bio, status, avatar_color, avatar_url, favorite_genre";

export type PersonCard = {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  status: string;
  color: string;
  initials: string;
  /** Profile picture URL (already checked with `safeAvatarUrl`), or null for initials. */
  avatarUrl: string | null;
  favoriteGenre: string | null;
};

export function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "YO";
}

export function toPersonCard(row: {
  id: string;
  handle: string;
  display_name: string;
  bio: string;
  status: string;
  avatar_color: string;
  avatar_url: string | null;
  favorite_genre: string | null;
}): PersonCard {
  return {
    id: row.id,
    handle: row.handle,
    displayName: row.display_name,
    bio: row.bio,
    status: row.status,
    color: row.avatar_color,
    initials: initialsOf(row.display_name),
    avatarUrl: safeAvatarUrl(row.avatar_url),
    favoriteGenre: row.favorite_genre,
  };
}

export function activityText(item: { kind: "started" | "watched" | "completed"; episode: number | null; anime: { format: string | null } }) {
  if (item.kind === "completed") return item.anime.format === "MOVIE" ? "watched the movie" : "completed an anime";
  if (item.kind === "started") return item.episode && item.episode > 1 ? `started watching (up to episode ${item.episode})` : "started a new anime";
  return `watched episode ${item.episode}`;
}

export function timeAgo(iso: string, now: number) {
  const minutes = Math.max(0, Math.round((now - new Date(iso).getTime()) / 60_000));
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days}d ago` : new Date(iso).toLocaleDateString();
}
