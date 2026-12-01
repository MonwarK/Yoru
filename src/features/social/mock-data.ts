/**
 * Fictional people and activity for the social preview. Nothing here is
 * a real user. `show` values index into `previewCatalog`.
 */
export type MockPerson = {
  id: string;
  name: string;
  handle: string;
  initials: string;
  color: string;
  bio: string;
  genre: string;
  show: number;
};

export const mockPeople: MockPerson[] = [
  { id: "aki", name: "Aki Tanaka", handle: "aki.afterdark", initials: "AK", color: "#513d72", bio: "One more episode. Always.", genre: "Action", show: 0 },
  { id: "mika", name: "Mika Chen", handle: "moonlit.mika", initials: "MC", color: "#79444d", bio: "Here for the beautifully broken stories.", genre: "Fantasy", show: 2 },
  { id: "ren", name: "Ren Park", handle: "ren.exe", initials: "RP", color: "#355d59", bio: "Big worlds. Even bigger watchlist.", genre: "Adventure", show: 4 },
  { id: "yuki", name: "Yuki Sato", handle: "yuki.mp4", initials: "YS", color: "#65502f", bio: "The opening song is never a skip.", genre: "Drama", show: 5 },
  { id: "kai", name: "Kai Morgan", handle: "kaiju.kai", initials: "KM", color: "#384f78", bio: "A little chaos, a lot of shonen.", genre: "Action", show: 3 },
  { id: "hana", name: "Hana Lee", handle: "hana.inbloom", initials: "HL", color: "#644d69", bio: "Collecting stories that feel like home.", genre: "Fantasy", show: 1 },
];

export type MockActivity = {
  id: string;
  person: string;
  show: number;
  action: "watched" | "completed" | "started";
  episode: number;
  /** Minutes before "now". */
  minutes: number;
  note: string;
  likes: number;
};

export const mockActivities: MockActivity[] = [
  { id: "a1", person: "aki", show: 0, action: "watched", episode: 12, minutes: 18, note: "That ending. I need a minute.", likes: 4 },
  { id: "a2", person: "mika", show: 2, action: "watched", episode: 8, minutes: 46, note: "Some journeys are worth taking slowly.", likes: 7 },
  { id: "a3", person: "ren", show: 4, action: "completed", episode: 25, minutes: 120, note: "A story I’m going to think about for a long time.", likes: 9 },
  { id: "a4", person: "aki", show: 3, action: "started", episode: 1, minutes: 240, note: "Finally seeing what all the hype is about.", likes: 2 },
  { id: "a5", person: "yuki", show: 5, action: "completed", episode: 1, minutes: 360, note: "Yes, I cried. No, I’m not taking questions.", likes: 5 },
  { id: "a6", person: "mika", show: 1, action: "started", episode: 1, minutes: 520, note: "The animation is on another level.", likes: 3 },
];

/** Episodes watched per preview title, per profile. */
export const initialViewingCounts: Record<string, number[]> = {
  me: [12, 26, 8, 12, 25, 1],
  aki: [12, 26, 0, 1, 25, 0],
  mika: [0, 1, 8, 12, 25, 1],
  ren: [23, 26, 28, 12, 25, 1],
  yuki: [6, 26, 28, 0, 25, 1],
  kai: [23, 26, 0, 12, 25, 0],
  hana: [0, 26, 28, 0, 6, 1],
};

/** Index of the single movie among the preview titles. */
export const MOVIE_INDEX = 5;
