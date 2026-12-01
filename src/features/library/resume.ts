export type ResumeTarget = {
  episode: number;
  label: string;
  /** Short secondary line, e.g. "Episode 4 of 12". Empty for a first watch. */
  detail: string;
};

/**
 * Where the hero's primary button should send the viewer, given how many
 * episodes they've watched (`progress`), how many episodes are out
 * (`available`, 0 when unknown) and the final total when it's known.
 */
export function resumeTarget(progress: number, available: number, total: number | null): ResumeTarget {
  const of = (episode: number) => (total ? `Episode ${episode} of ${total}` : `Episode ${episode}`);

  if (progress <= 0) return { episode: 1, label: "Watch Now", detail: "" };
  if (total !== null && progress >= total) return { episode: 1, label: "Watch Again", detail: "Completed" };

  const next = progress + 1;
  if (available > 0 && next > available) {
    // Caught up with an airing show: offer the latest released episode.
    return { episode: available, label: "Rewatch Latest", detail: `Caught up · ${of(available)}` };
  }
  return { episode: next, label: "Continue Watching", detail: of(next) };
}
