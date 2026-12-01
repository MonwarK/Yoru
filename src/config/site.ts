export const mainNav = [
  { label: "Discover", href: "/" },
  { label: "Series", href: "/series" },
  { label: "Movies", href: "/movies" },
  { label: "My watchlist", href: "/watchlist" },
  { label: "Friends", href: "/friends" },
] as const;

export const genres = ["All anime", "Action", "Adventure", "Fantasy", "Drama", "Movies"] as const;
export type Genre = (typeof genres)[number];

export function parseGenre(value: string | string[] | undefined): Genre {
  const candidate = Array.isArray(value) ? value[0] : value;
  return genres.find((genre) => genre === candidate) ?? "All anime";
}

/** Choices for "favourite genre" at sign-up (AniList genre names). */
export const favoriteGenres = [
  "Action",
  "Adventure",
  "Comedy",
  "Drama",
  "Fantasy",
  "Horror",
  "Mystery",
  "Romance",
  "Sci-Fi",
  "Slice of Life",
  "Sports",
  "Supernatural",
  "Thriller",
] as const;
