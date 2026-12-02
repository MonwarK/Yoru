import { describe, expect, it } from "vitest";
import { resumeTarget } from "./resume";

describe("resumeTarget", () => {
  it("starts at episode 1 when nothing is watched", () => {
    expect(resumeTarget(0, 12, 12)).toEqual({ episode: 1, label: "Watch Now", detail: "" });
  });

  it("continues with the next episode", () => {
    expect(resumeTarget(3, 12, 12)).toEqual({ episode: 4, label: "Continue Watching", detail: "Episode 4 of 12" });
  });

  it("omits the total when it isn't known", () => {
    expect(resumeTarget(3, 8, null).detail).toBe("Episode 4");
  });

  it("offers a rewatch from the start once completed", () => {
    expect(resumeTarget(12, 12, 12)).toEqual({ episode: 1, label: "Watch Again", detail: "Completed" });
    expect(resumeTarget(1, 1, 1).label).toBe("Watch Again");
  });

  it("points at the latest episode when caught up with an airing show", () => {
    expect(resumeTarget(8, 8, null)).toEqual({ episode: 8, label: "Rewatch Latest", detail: "Caught up · Episode 8" });
  });

  it("continues when the number of released episodes is unknown", () => {
    expect(resumeTarget(5, 0, null)).toEqual({ episode: 6, label: "Continue Watching", detail: "Episode 6" });
  });
});
