"use client";

import Link from "next/link";
import { use, useState } from "react";
import { browser } from "react-dom";
import { Poster } from "@/components/anime/poster";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/icon";
import { updateStatusAction } from "@/features/authentication/profile-actions";
import { previewCatalog } from "@/lib/anilist/preview-catalog";
import { useLocalStore } from "@/lib/storage/use-local-store";
import { FriendAvatar } from "./friend-avatar";
import { mockPeople, MOVIE_INDEX } from "./mock-data";
import { computeStats, logProgress, removeLastEpisode, seedViewingData, type ViewingData } from "./viewing-history";

const TABS = ["Activity", "Anime library", "Achievements"] as const;
type Tab = (typeof TABS)[number];
const tabId = (tab: string) => `profile-tab-${tab.split(" ").join("-")}`;
const button = buttonStyles.outline;

/** The signed-in user's real profile fields (from Supabase). */
export type OwnProfile = {
  displayName: string;
  handle: string;
  bio: string;
  status: string;
  favoriteGenre: string | null;
  avatarColor: string;
};

/**
 * Social profile. For `me`, the name, username, genre and status are the
 * user's real Supabase profile; viewing stats and activity are still sample
 * data kept in this browser. Other profiles are fictional and reset on reload.
 */
export function SocialProfile({ id, owner }: { id: string; owner?: OwnProfile }) {
  use(browser("Demo viewing history is stored in this browser's localStorage."));
  const own = id === "me";
  const base = own ? mockPeople[0] : mockPeople.find((item) => item.id === id);
  if (!base) throw new Error(`Unknown demo profile: ${id}`);
  const person =
    own && owner
      ? {
          ...base,
          id: "me",
          name: owner.displayName,
          handle: owner.handle,
          initials: initialsOf(owner.displayName),
          color: owner.avatarColor,
          genre: owner.favoriteGenre ?? "Anime",
          bio: owner.bio || "Collecting stories, one episode at a time.",
        }
      : base;

  const [seed] = useState(() => seedViewingData(id, person.bio, Date.now()));
  const stored = useLocalStore<ViewingData>("yoru:profile-viewing-demo", seed);
  const memory = useState(seed);
  const [data, setData] = own ? stored : memory;

  const [tab, setTab] = useState<Tab>("Activity");
  const [filter, setFilter] = useState("All anime");
  const [selectedShow, setSelectedShow] = useState(0);
  const [notice, setNotice] = useState("");
  const [lastRemoval, setLastRemoval] = useState<ViewingData | null>(null);
  const [savedStatus, setSavedStatus] = useState(owner?.status ?? null);
  const status = own ? savedStatus : data.status;
  const [draft, setDraft] = useState(status ?? "");

  const { episodes, movies, series, genresWatched, completed, achievements, unlocked } = computeStats(data.entries);
  const selected = previewCatalog[selectedShow];
  const selectedWatched = data.entries[selectedShow].watched;

  const log = (finish: boolean) => {
    const at = Date.now();
    const next = logProgress(data, selectedShow, finish, at);
    if (!next) return;
    setLastRemoval(null);
    setData(next);
    setNotice(`Logged ${selected.title} · ${new Date(at).toLocaleTimeString()}. Stats and achievements updated.`);
  };

  const removeLast = () => {
    const at = Date.now();
    const next = removeLastEpisode(data, selectedShow, at);
    if (!own || !next) return;
    setLastRemoval(data);
    setData(next);
    setNotice(
      `${selectedShow === MOVIE_INDEX ? "Movie unlogged" : `Episode ${selectedWatched} removed`}: ${selected.title}. Stats and achievements recalculated · ${new Date(at).toLocaleTimeString()}`,
    );
  };

  const undoRemoval = () => {
    if (!lastRemoval) return;
    setData((previous) => ({ ...previous, entries: lastRemoval.entries, events: lastRemoval.events }));
    setLastRemoval(null);
    setNotice(`Removal undone. Previous progress and activity restored · ${new Date().toLocaleTimeString()}`);
  };

  const isComplete = (entry: { show: number; watched: number }) => entry.watched >= previewCatalog[entry.show].episodes;
  const visibleLibrary = data.entries.filter((entry) =>
    filter === "Completed" ? isComplete(entry) : filter === "Watching" ? entry.watched > 0 && !isComplete(entry) : entry.watched > 0,
  );

  return (
    <>
      <Link href="/friends" className={`mb-4 inline-flex items-center gap-2 text-zinc-300 ${button}`}>
        ← Back to friends
      </Link>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-surface">
        <div className="flex h-36 items-start justify-end bg-gradient-to-br from-[#513d72] via-[#43232e] to-[#161820] p-5 md:h-44">
          <span className="h-fit rounded-full border border-white/25 bg-black/30 px-3 py-1 text-xs font-semibold tracking-wider">{own ? "SAMPLE VIEWING STATS" : "MOCK PROFILE"}</span>
        </div>
        <div className="relative px-6 pb-7 md:px-9">
          <div
            aria-hidden="true"
            className="-mt-8 mb-5 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-surface text-2xl font-extrabold"
            style={{ backgroundColor: person.color }}
          >
            {person.initials}
          </div>
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-crimson-soft">{own ? "YOUR ANIME JOURNEY" : "A LITTLE CORNER OF YORU"}</p>
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{person.name}</h1>
              <p className="mt-2 text-sm text-zinc-300">
                @{person.handle} · {person.genre} enthusiast
              </p>
            </div>
            <div className="rounded-lg border border-gold/30 bg-gold/5 px-4 py-3 text-sm text-gold">
              {unlocked} / {achievements.length} achievements unlocked
            </div>
          </div>
          <div className="mt-6 rounded-lg border border-white/10 bg-canvas p-4">
            <p className="text-xs font-semibold tracking-widest text-crimson-soft">CURRENT STATUS</p>
            <p className="mt-2 break-words text-sm leading-6 text-zinc-300">{status || "No status yet."}</p>
          </div>
          {own && (
            <form
              onSubmit={async (event) => {
                event.preventDefault();
                const next = draft.trim();
                const previous = savedStatus;
                setSavedStatus(next);
                const result = await updateStatusAction(next);
                if (result.ok) {
                  setNotice(`Status updated · ${new Date().toLocaleTimeString()}`);
                } else {
                  setSavedStatus(previous);
                  setNotice(result.error ?? "We couldn’t save your status.");
                }
              }}
              className="mt-4 flex flex-wrap gap-3"
            >
              <input
                aria-label="Your profile status"
                maxLength={180}
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="What’s on your mind?"
                className="focus-ring min-h-11 min-w-0 flex-1 rounded-md border border-white/25 bg-white/5 px-3 text-sm"
              />
              <button className={button} type="submit">
                Update status
              </button>
            </form>
          )}
        </div>
      </section>

      <div className="my-6 grid grid-cols-2 gap-3 md:grid-cols-4">
        {(
          [
            [episodes, "Episodes watched"],
            [movies, "Movies watched"],
            [series, "Series completed"],
            [genresWatched, "Genres explored"],
          ] as const
        ).map(([value, label]) => (
          <div key={label} className="rounded-xl border border-white/10 bg-surface p-5">
            <p className="text-3xl font-extrabold">{value}</p>
            <p className="mt-2 text-sm text-zinc-300">{label}</p>
          </div>
        ))}
      </div>

      <p role="status" className="mb-5 min-h-6 text-sm text-sage">
        {notice || "Sample viewing records · Not synced with AniList or real playback."}
      </p>

      <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
        <section className="min-w-0">
          <div role="tablist" aria-label="Profile sections" className="mb-6 flex gap-6 overflow-x-auto border-b border-white/10">
            {TABS.map((item) => (
              <button
                key={item}
                id={tabId(item)}
                role="tab"
                aria-selected={tab === item}
                aria-controls="profile-panel"
                onClick={() => setTab(item)}
                className={`focus-ring min-h-12 shrink-0 border-b-2 text-sm font-semibold ${tab === item ? "border-crimson" : "border-transparent text-zinc-300"}`}
              >
                {item}
              </button>
            ))}
          </div>

          <div id="profile-panel" role="tabpanel" aria-labelledby={tabId(tab)}>
            {tab === "Activity" ? (
              <div className="space-y-4">
                {data.events.slice(0, 30).map((event) => {
                  const show = previewCatalog[event.show];
                  return (
                    <article key={event.id} className="rounded-xl border border-white/10 bg-surface p-5">
                      <div className="mb-4 flex items-center gap-3">
                        <FriendAvatar person={person} />
                        <div>
                          <p className="text-sm font-semibold">{person.name}</p>
                          <time dateTime={new Date(event.at).toISOString()} className="text-xs text-zinc-300">
                            {new Date(event.at).toLocaleString()}
                          </time>
                        </div>
                      </div>
                      <p className="mb-3 text-sm text-zinc-300">{event.text}</p>
                      <Link href={`/anime/${show.id}`} className="focus-ring flex min-h-11 w-full items-center gap-4 rounded-lg border border-white/10 bg-canvas p-3 text-left">
                        <Poster show={show} sizes="64px" className="h-24 w-16 shrink-0 rounded" />
                        <span className="min-w-0">
                          <span className="block text-base font-bold">{show.title}</span>
                          <span className="mt-2 block text-sm text-zinc-300">
                            {show.genre} · {show.year}
                          </span>
                        </span>
                        <Icon name="chevron" className="ml-auto h-5 w-5" />
                      </Link>
                    </article>
                  );
                })}
              </div>
            ) : tab === "Anime library" ? (
              <>
                <div className="mb-5 flex flex-wrap gap-2">
                  {["All anime", "Watching", "Completed"].map((item) => (
                    <button
                      key={item}
                      aria-pressed={filter === item}
                      onClick={() => setFilter(item)}
                      className={`${button} ${filter === item ? "bg-crimson-deep" : "bg-elevated"}`}
                    >
                      {item}
                    </button>
                  ))}
                </div>
                <div className="space-y-3">
                  {visibleLibrary.map((entry) => {
                    const show = previewCatalog[entry.show];
                    return (
                      <Link key={show.id} href={`/anime/${show.id}`} className="focus-ring flex w-full items-center gap-4 rounded-xl border border-white/10 bg-surface p-4 text-left">
                        <Poster show={show} sizes="64px" className="h-24 w-16 shrink-0 rounded" />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-bold">{show.title}</span>
                          <span className="mt-2 block text-xs text-zinc-300">
                            {isComplete(entry) ? "Completed" : "Watching"} · {entry.watched} / {show.episodes}{" "}
                            {entry.show === MOVIE_INDEX ? "movie" : "episodes"}
                          </span>
                          <progress aria-label={`${show.title} progress`} value={entry.watched} max={show.episodes} className="mt-3 h-1.5 w-full accent-crimson" />
                        </span>
                      </Link>
                    );
                  })}
                </div>
                {!visibleLibrary.length && <p className="py-8 text-sm text-zinc-300">No titles in this category yet.</p>}
              </>
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {achievements.map((item) => {
                  const earned = item.current >= item.goal;
                  const progress = Math.min(item.current, item.goal);
                  return (
                    <article key={item.name} className={`rounded-xl border p-5 ${earned ? "border-gold/40 bg-gold/5" : "border-white/10 bg-surface"}`}>
                      <div className="mb-4 flex items-center justify-between gap-3">
                        <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${earned ? "bg-gold/10 text-gold" : "bg-white/5 text-zinc-300"}`}>
                          <Icon name={item.icon} />
                        </span>
                        <span className={`text-xs font-semibold ${earned ? "text-gold" : "text-zinc-300"}`}>{earned ? "UNLOCKED" : "LOCKED"}</span>
                      </div>
                      <h3 className="text-base font-bold">{item.name}</h3>
                      <p className="mt-2 text-sm text-zinc-300">{item.detail}</p>
                      <progress
                        aria-label={`${item.name}: ${progress} of ${item.goal}`}
                        max={item.goal}
                        value={progress}
                        className={`mt-5 h-2 w-full ${earned ? "accent-gold" : "accent-crimson"}`}
                      />
                      <p className="mt-2 text-xs text-zinc-300">
                        {progress} / {item.goal} · {earned ? "Achievement earned" : `${item.goal - item.current} to go`}
                      </p>
                    </article>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <aside className="min-w-0 space-y-5">
          {own && (
            <section className="rounded-xl border border-crimson-soft/25 bg-gradient-to-br from-wine to-surface p-5">
              <p className="text-xs font-semibold tracking-widest text-blush">YOUR VIEWING PROGRESS</p>
              <h2 className="mt-3 text-lg font-bold">Log your next chapter.</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-300">
                Demo only. Add or correct progress to update your stats and badges. This does not play video.
              </p>
              <label className="mt-4 block text-sm">
                Anime
                <select
                  value={selectedShow}
                  onChange={(event) => setSelectedShow(Number(event.target.value))}
                  className="focus-ring mt-2 min-h-11 w-full min-w-0 rounded-md border border-white/20 bg-elevated px-3 text-sm"
                >
                  {previewCatalog.map((show, index) => (
                    <option key={show.id} value={index}>
                      {show.title}
                    </option>
                  ))}
                </select>
              </label>
              <p className="mt-3 text-xs text-zinc-300">
                {selectedWatched} / {selected.episodes} logged
              </p>
              <div className="mt-4 flex flex-col gap-3">
                <button
                  disabled={selectedWatched >= selected.episodes}
                  onClick={() => log(false)}
                  className={`${button} bg-crimson-deep disabled:cursor-not-allowed disabled:bg-zinc-700`}
                >
                  {selectedShow === MOVIE_INDEX ? "Log movie" : "Log one episode"}
                </button>
                <button
                  disabled={selectedWatched >= selected.episodes}
                  onClick={() => log(true)}
                  className={`${button} disabled:cursor-not-allowed disabled:text-zinc-300`}
                >
                  Mark title completed
                </button>
                <button
                  disabled={selectedWatched <= 0}
                  onClick={removeLast}
                  className={`${button} text-blush disabled:cursor-not-allowed disabled:text-zinc-300`}
                >
                  {selectedShow === MOVIE_INDEX ? "Unlog movie" : "Remove last episode"}
                </button>
                {lastRemoval && (
                  <button onClick={undoRemoval} className={`${button} text-sage`}>
                    Undo last removal
                  </button>
                )}
              </div>
              <p className="mt-4 text-xs leading-5 text-zinc-300">
                Removing progress can move a completed title back to Watching and re-lock badges below their requirements. At zero, it leaves your watched library.
              </p>
            </section>
          )}
          <section className="rounded-xl border border-white/10 bg-surface p-5">
            <h2 className="text-lg font-bold">Recently completed</h2>
            <div className="mt-4 space-y-3">
              {completed.slice(0, 4).map((entry) => (
                <Link
                  key={entry.show}
                  href={`/anime/${previewCatalog[entry.show].id}`}
                  className="focus-ring flex min-h-11 w-full items-center gap-3 rounded-md p-2 text-left hover:bg-white/5"
                >
                  <Icon name="check" className="h-4 w-4 text-sage" />
                  <span className="text-sm">{previewCatalog[entry.show].title}</span>
                </Link>
              ))}
            </div>
            {!completed.length && <p className="mt-3 text-sm text-zinc-300">The first finish is still ahead.</p>}
          </section>
          {!own && (
            <Link href="/profile/me" className={`flex items-center justify-center ${button}`}>
              Try your own demo profile
            </Link>
          )}
        </aside>
      </div>

      <p className="mt-10 border-t border-white/10 pt-5 text-sm leading-6 text-zinc-300">
        Fictional profile preview. Stats count logged series episodes and completed movies separately. Achievements are derived from these six demo titles. Only your own demo profile can be edited; changes stay in this browser.
      </p>
    </>
  );
}

function initialsOf(name: string) {
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? parts[0]?.[1] ?? "")).toUpperCase() || "YO";
}
