import type { AnimeSummary } from "./types";

/**
 * Hand-picked titles from the Figma design. Shown when AniList is
 * unreachable, and used by the design library and the mock social pages.
 * IDs are real AniList IDs so detail links resolve.
 */
export const previewCatalog: AnimeSummary[] = [
  { id: 113415, title: "Jujutsu Kaisen", genre: "Action", rating: "8.7", year: "2023", episodes: 23, image: "https://cdn.myanimelist.net/images/anime/1171/109222.jpg", tag: "TRENDING", color: "#45546b" },
  { id: 101922, title: "Demon Slayer", genre: "Fantasy", rating: "8.6", year: "2024", episodes: 26, image: "https://cdn.myanimelist.net/images/anime/1286/99889.jpg", tag: "NEW SEASON", color: "#4b695e" },
  { id: 154587, title: "Frieren: Beyond Journey’s End", genre: "Adventure", rating: "9.3", year: "2023", episodes: 28, image: "https://cdn.myanimelist.net/images/anime/1015/138006.jpg", tag: "", color: "#708274" },
  { id: 127230, title: "Chainsaw Man", genre: "Action", rating: "8.5", year: "2022", episodes: 12, image: "https://cdn.myanimelist.net/images/anime/1806/126216.jpg", tag: "", color: "#966340" },
  { id: 16498, title: "Attack on Titan", genre: "Drama", rating: "9.1", year: "2023", episodes: 25, image: "https://cdn.myanimelist.net/images/anime/10/47347.jpg", tag: "FAN FAVORITE", color: "#73543d" },
  { id: 21519, title: "Your Name.", genre: "Movies", rating: "8.8", year: "2016", episodes: 1, image: "https://cdn.myanimelist.net/images/anime/5/87048.jpg", tag: "", color: "#376d92", format: "MOVIE" },
].map((show) => ({
  romaji: show.title,
  native: null,
  genres: [show.genre],
  status: null,
  ...show,
  format: show.format ?? "TV",
}));
