import { describe, expect, it } from "vitest";
import { parseEmbedEpisode } from "./embed-messages";

const vidrift = {
  type: "vidrift:paused",
  tmdbId: "45790",
  mediaType: "tv",
  season: 1,
  episode: 3,
  anilist: { id: 14719, mal: 14719, episode: 3 },
  currentTime: 2.632071,
};

describe("parseEmbedEpisode", () => {
  it("reads the AniList title and episode from a VidRift message", () => {
    expect(parseEmbedEpisode(vidrift)).toEqual({ animeId: 14719, episode: 3 });
  });

  it("works for any VidRift event type", () => {
    expect(parseEmbedEpisode({ ...vidrift, type: "vidrift:timeupdate" })).toEqual({ animeId: 14719, episode: 3 });
  });

  it("uses the AniList episode, not the TMDB season episode", () => {
    expect(parseEmbedEpisode({ ...vidrift, episode: 1, anilist: { id: 14719, episode: 13 } })).toEqual({
      animeId: 14719,
      episode: 13,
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
    expect(parseEmbedEpisode(data)).toBeNull();
  });
});
