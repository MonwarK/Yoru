// Server-side only: imported by the cached service layer, never by Client Components.
const ENDPOINT = "https://graphql.anilist.co";
const TIMEOUT_MS = 8000;

export class AniListError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = "AniListError";
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

/**
 * Low-level AniList GraphQL request. Returns `null` when AniList reports
 * the requested resource does not exist (HTTP 404), so callers can
 * render a not-found page instead of an error.
 */
export async function anilistRequest<T>(
  query: string,
  variables: Record<string, unknown>,
): Promise<T | null> {
  let response: Response;
  try {
    response = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    throw new AniListError("AniList could not be reached. Please try again.");
  }

  if (response.status === 404) return null;
  if (response.status === 429) {
    throw new AniListError("AniList is busy. Please wait a minute and retry.", 429);
  }
  if (!response.ok) {
    throw new AniListError("AniList could not be reached. Please try again.", response.status);
  }

  const body: unknown = await response.json();
  if (!isRecord(body)) throw new AniListError("AniList returned an unexpected response.");
  if (Array.isArray(body.errors) && body.errors.length) {
    const first: unknown = body.errors[0];
    const message = isRecord(first) && typeof first.message === "string" ? first.message : undefined;
    throw new AniListError(message ?? "AniList returned an error.");
  }
  if (!isRecord(body.data)) throw new AniListError("No data returned by AniList.");
  return body.data as T;
}
