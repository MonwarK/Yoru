import { describe, expect, it } from "vitest";
import { hasWatchedMost, parseEmbedPlayback, type EmbedPlayback } from "./embed-messages";

const vidrift = {
  type: "vidrift:paused",
  tmdbId: "45790",
  mediaType: "tv",
  season: 1,
  episode: 3,
  anilist: { id: 14719, mal: 14719, episode: 3 },
  currentTime: 2.632071,
};

describe("parseEmbedPlayback", () => {
  it("reads a VidRift message", () => {
    expect(parseEmbedPlayback(vidrift)).toEqual({
      animeId: 14719,
      episode: 3,
      event: "paused",
      currentTime: 2.632071,
      duration: null,
    });
  });

  it("reads the duration when sent", () => {
    expect(parseEmbedPlayback({ ...vidrift, type: "vidrift:timeupdate", duration: 5400 })).toMatchObject({
      event: "timeupdate",
      duration: 5400,
    });
  });

  it("uses the AniList episode, not the TMDB season episode", () => {
    expect(parseEmbedPlayback({ ...vidrift, episode: 1, anilist: { id: 14719, episode: 13 } })).toMatchObject({
      animeId: 14719,
      episode: 13,
    });
  });

  it("treats bad times as missing", () => {
    expect(parseEmbedPlayback({ ...vidrift, currentTime: "12", duration: Number.NaN })).toMatchObject({
      currentTime: null,
      duration: null,
    });
  });

  it.each([
    ["missing anilist", { type: "vidrift:paused" }],
    ["string id", { ...vidrift, anilist: { id: "14719", episode: 3 } }],
    ["zero episode", { ...vidrift, anilist: { id: 14719, episode: 0 } }],
    ["fractional episode", { ...vidrift, anilist: { id: 14719, episode: 2.5 } }],
    ["unknown provider", { ...vidrift, type: "other:paused" }],
    ["string data", "vidrift:paused"],
    ["null", null],
  ])("ignores %s", (_, data) => {
    expect(parseEmbedPlayback(data)).toBeNull();
  });
});

describe("hasWatchedMost", () => {
  const at = (currentTime: number | null, extra: Partial<EmbedPlayback> = {}): EmbedPlayback => ({
    animeId: 1,
    episode: 1,
    event: "timeupdate",
    currentTime,
    duration: null,
    ...extra,
  });
  const runtime = 100 * 60; // a 100-minute film

  it("is false before 85% of the runtime", () => {
    expect(hasWatchedMost(at(84 * 60), runtime)).toBe(false);
  });

  it("is true from 85% of the runtime (credits included)", () => {
    expect(hasWatchedMost(at(85 * 60), runtime)).toBe(true);
  });

  it("prefers the player's own duration over AniList's runtime", () => {
    expect(hasWatchedMost(at(80 * 60, { duration: 90 * 60 }), runtime)).toBe(true);
  });

  it("counts an ended event regardless of position", () => {
    expect(hasWatchedMost(at(null, { event: "ended" }), null)).toBe(true);
  });

  it("can't decide without a length or a position", () => {
    expect(hasWatchedMost(at(99 * 60), null)).toBe(false);
    expect(hasWatchedMost(at(null), runtime)).toBe(false);
  });
});
