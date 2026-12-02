/** Activity items and their pagination (no server or client APIs, so it's testable). */

import type { AnimeSummary } from "@/lib/anilist/types";
import type { PersonCard } from "../person";

/** One page of a newest-first list, with the cursor for the next page (`null` at the end). */
export type Page<T> = { items: T[]; nextCursor: string | null };

export const ACTIVITY_PAGE_SIZE = 6;

export const ACTIVITY_KINDS = ["started", "watched", "completed"] as const;
export type ActivityKind = (typeof ACTIVITY_KINDS)[number];

/** One update in someone's activity (written by the database when they watch). */
export type ActivityItem = {
  id: string;
  kind: ActivityKind;
  episode: number | null;
  note: string;
  likeCount: number;
  createdAt: string;
  anime: AnimeSummary;
};

/** An activity item in the friends feed: who posted it and whether the viewer liked it. */
export type FeedItem = ActivityItem & { person: PersonCard; liked: boolean };

/**
 * Where the next page starts: the last item's `created_at` (exactly as
 * Postgres returned it, microseconds included) and `id`, which breaks ties.
 */
type Cursor = { createdAt: string; id: string };

const TIMESTAMP = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function encodeCursor(row: { created_at: string; id: string }): string {
  return `${row.created_at}|${row.id}`;
}

/** Parse a cursor from the client, or `null` when it's malformed. */
export function parseCursor(raw: unknown): Cursor | null {
  if (typeof raw !== "string" || raw.length > 80) return null;
  const [createdAt, id, ...rest] = raw.split("|");
  if (rest.length || !createdAt || !id || !TIMESTAMP.test(createdAt) || !UUID.test(id)) return null;
  return { createdAt, id };
}

/**
 * PostgREST `or` filter for rows after the cursor in newest-first order
 * (`created_at desc, id desc`). Values are validated by `parseCursor`; the
 * timestamp is quoted because it contains `:` and `+`.
 */
export function afterCursorFilter(cursor: Cursor): string {
  const at = `"${cursor.createdAt}"`;
  return `created_at.lt.${at},and(created_at.eq.${at},id.lt.${cursor.id})`;
}

/**
 * Turn rows fetched with `limit(ACTIVITY_PAGE_SIZE + 1)` into a page: the
 * extra row only signals that another page exists.
 */
export function toPage<Row extends { created_at: string; id: string }, T>(rows: Row[], map: (rows: Row[]) => T[]): Page<T> {
  const hasMore = rows.length > ACTIVITY_PAGE_SIZE;
  const kept = hasMore ? rows.slice(0, ACTIVITY_PAGE_SIZE) : rows;
  const last = kept.at(-1);
  return { items: map(kept), nextCursor: hasMore && last ? encodeCursor(last) : null };
}

export function isActivityKind(value: unknown): value is ActivityKind {
  return typeof value === "string" && (ACTIVITY_KINDS as readonly string[]).includes(value);
}
