import { describe, expect, it } from "vitest";
import { ACTIVITY_PAGE_SIZE, afterCursorFilter, encodeCursor, isActivityKind, parseCursor, toPage } from "./activity-page";

const id = "3f2b8c1e-4d5a-4b6c-8d7e-9f0a1b2c3d4e";
const createdAt = "2026-12-01T13:58:09.123456+00:00";

describe("cursor", () => {
  it("round-trips a row's position", () => {
    expect(parseCursor(encodeCursor({ created_at: createdAt, id }))).toEqual({ createdAt, id });
  });

  it.each([
    ["not a string", 42],
    ["missing id", createdAt],
    ["bad id", `${createdAt}|not-a-uuid`],
    ["bad timestamp", `yesterday|${id}`],
    ["extra part", `${createdAt}|${id}|x`],
    ["filter injection", `${createdAt}),id.gt.0|${id}`],
  ])("rejects %s", (_, raw) => {
    expect(parseCursor(raw)).toBeNull();
  });

  it("builds a newest-first keyset filter with the timestamp quoted", () => {
    expect(afterCursorFilter({ createdAt, id })).toBe(`created_at.lt."${createdAt}",and(created_at.eq."${createdAt}",id.lt.${id})`);
  });
});

describe("toPage", () => {
  const rows = (count: number) =>
    Array.from({ length: count }, (_, index) => ({ id: `${index}`, created_at: `2026-12-01T00:00:${String(59 - index).padStart(2, "0")}Z` }));
  const ids = (list: { id: string }[]) => list.map((row) => row.id);

  it("keeps a page and points at its last row when there's more", () => {
    const page = toPage(rows(ACTIVITY_PAGE_SIZE + 1), ids);
    expect(page.items).toHaveLength(ACTIVITY_PAGE_SIZE);
    expect(page.nextCursor).toBe(encodeCursor(rows(ACTIVITY_PAGE_SIZE)[ACTIVITY_PAGE_SIZE - 1]));
  });

  it("ends when there's no extra row", () => {
    expect(toPage(rows(ACTIVITY_PAGE_SIZE), ids).nextCursor).toBeNull();
    expect(toPage(rows(0), ids)).toEqual({ items: [], nextCursor: null });
  });
});

describe("isActivityKind", () => {
  it("accepts known kinds only", () => {
    expect(isActivityKind("watched")).toBe(true);
    expect(isActivityKind("deleted")).toBe(false);
    expect(isActivityKind(null)).toBe(false);
  });
});
