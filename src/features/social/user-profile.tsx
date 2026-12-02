"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Poster } from "@/components/anime/poster";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon, type IconName } from "@/components/ui/icon";
import { updateStatusAction } from "@/features/authentication/profile-actions";
import { setEpisodeWatched } from "@/features/library/library-actions";
import { AvatarEditor } from "./avatar-editor";
import { FriendAvatar } from "./friend-avatar";
import { LoadMoreButton } from "./load-more-button";
import { initialsOf } from "./person";
import type { ActivityItem, ProfileView } from "./profile-data";
import { computeProfileStats, keepWatching, recentlyCompleted, type LibraryItem } from "./profile-stats";
import { loadProfileActivityPage } from "./social-actions";
import { usePagedList } from "./use-paged-list";

const TABS = ["Activity", "Anime library", "Achievements"] as const;
type Tab = (typeof TABS)[number];
const FILTERS = ["All anime", "Watching", "Completed", "Planned"] as const;
type Filter = (typeof FILTERS)[number];
const tabId = (tab: string) => `profile-tab-${tab.split(" ").join("-")}`;
const button = buttonStyles.outline;
const ICONS: readonly IconName[] = ["search", "play", "plus", "arrow", "check", "close", "chevron", "bookmark", "user", "volume"];

function activityText(item: ActivityItem) {
  if (item.kind === "completed") return item.anime.format === "MOVIE" ? "Watched the movie" : "Completed";
  if (item.kind === "started") return item.episode && item.episode > 1 ? `Started watching (up to episode ${item.episode})` : "Started watching";
  return `Watched episode ${item.episode}`;
}

const VISIBILITY_LABEL = { public: "everyone on Yoru", friends: "friends", private: "only you" } as const;

/** A real Yoru profile: own (editable) or someone else's (read-only, as RLS allows). */
export function UserProfile({ view, own }: { view: ProfileView; own: boolean }) {
  const router = useRouter();
  const { profile, library, achievements } = view;
  const activity = usePagedList(view.activity);
  const activities = activity.items;
  const [tab, setTab] = useState<Tab>("Activity");
  const [filter, setFilter] = useState<Filter>("All anime");
  const [status, setStatus] = useState(profile.status);
  const [draft, setDraft] = useState(profile.status);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [pending, startTransition] = useTransition();

  const stats = computeProfileStats(library);
  const unlocked = achievements.filter((item) => item.current >= item.goal).length;
  const person = { color: profile.avatar_color, initials: initialsOf(profile.display_name), avatarUrl: profile.avatar_url };
  const continueList = own ? keepWatching(library) : [];
  const completed = recentlyCompleted(library);
  const hiddenFromViewer = !own && profile.activity_visibility !== "public" && library.length === 0 && activities.length === 0;

  const visibleLibrary = library.filter((item) =>
    filter === "All anime" ? true : filter === "Watching" ? item.status === "watching" : filter === "Completed" ? item.status === "completed" : item.status === "planned",
  );

  const changeProgress = (item: LibraryItem, delta: 1 | -1) => {
    setBusyId(item.anime.id);
    setNotice("");
    startTransition(async () => {
      const episode = delta === 1 ? item.progress + 1 : item.progress;
      const result = await setEpisodeWatched(item.anime.id, episode, delta === 1);
      setBusyId(null);
      if (!result.ok) {
        setNotice(result.error);
        return;
      }
      setNotice(`${item.anime.title}: ${result.value.progress} episode${result.value.progress === 1 ? "" : "s"} watched.`);
      router.refresh();
    });
  };

  return (
    <>
      <Link href="/friends" className={`mb-4 inline-flex items-center gap-2 text-zinc-300 ${button}`}>
        ← Back to friends
      </Link>

      <section className="overflow-hidden rounded-2xl border border-white/10 bg-surface">
        <div className="flex h-36 items-start justify-end bg-gradient-to-br from-[#513d72] via-[#43232e] to-[#161820] p-5 md:h-44">
          <span className="h-fit rounded-full border border-white/25 bg-black/30 px-3 py-1 text-xs font-semibold tracking-wider">
            ACTIVITY VISIBLE TO {VISIBILITY_LABEL[profile.activity_visibility].toUpperCase()}
          </span>
        </div>
        <div className="relative px-6 pb-7 md:px-9">
          {own ? (
            <AvatarEditor person={person} onNotice={setNotice} />
          ) : (
            <FriendAvatar person={person} className="-mt-8 mb-5 h-20 w-20 rounded-2xl border-4 border-surface text-2xl font-extrabold" sizes="80px" />
          )}
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-crimson-soft">{own ? "YOUR ANIME JOURNEY" : "A LITTLE CORNER OF YORU"}</p>
              <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">{profile.display_name}</h1>
              <p className="mt-2 text-sm text-zinc-300">
                @{profile.handle}
                {profile.favorite_genre ? ` · ${profile.favorite_genre} enthusiast` : ""}
              </p>
              {profile.bio && <p className="mt-3 max-w-xl text-sm leading-6 text-zinc-300">{profile.bio}</p>}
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
                const previous = status;
                setStatus(next);
                const result = await updateStatusAction(next);
                if (result.ok) setNotice(`Status updated · ${new Date().toLocaleTimeString()}`);
                else {
                  setStatus(previous);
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
            [stats.episodes, "Episodes watched"],
            [stats.movies, "Movies watched"],
            [stats.series, "Series completed"],
            [stats.genres, "Genres explored"],
          ] as const
        ).map(([value, label]) => (
          <div key={label} className="rounded-xl border border-white/10 bg-surface p-5">
            <p className="text-3xl font-extrabold">{value}</p>
            <p className="mt-2 text-sm text-zinc-300">{label}</p>
          </div>
        ))}
      </div>

      <p role="status" aria-live="polite" className="mb-5 min-h-6 text-sm text-sage">
        {notice}
      </p>

      {hiddenFromViewer ? (
        <div className="rounded-xl border border-dashed border-white/20 p-10 text-center">
          <h2 className="text-lg font-semibold">{profile.display_name} keeps their watching to {VISIBILITY_LABEL[profile.activity_visibility]}.</h2>
          <p className="mt-3 text-sm text-zinc-300">Their library, activity and achievements aren’t visible to you.</p>
        </div>
      ) : (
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
                activities.length ? (
                  <div className="space-y-4">
                    {activities.map((item) => (
                      <article key={item.id} className="rounded-xl border border-white/10 bg-surface p-5">
                        <div className="mb-4 flex items-center gap-3">
                          <FriendAvatar person={person} />
                          <div>
                            <p className="text-sm font-semibold">{profile.display_name}</p>
                            <time dateTime={item.createdAt} className="text-xs text-zinc-300" suppressHydrationWarning>
                              {new Date(item.createdAt).toLocaleString()}
                            </time>
                          </div>
                        </div>
                        <p className="mb-3 text-sm text-zinc-300">{activityText(item)}</p>
                        <Link href={`/anime/${item.anime.id}`} className="focus-ring flex min-h-11 w-full items-center gap-4 rounded-lg border border-white/10 bg-canvas p-3 text-left">
                          <Poster show={item.anime} sizes="64px" className="h-24 w-16 shrink-0 rounded" />
                          <span className="min-w-0">
                            <span className="block text-base font-bold">{item.anime.title}</span>
                            <span className="mt-2 block text-sm text-zinc-300">
                              {item.anime.genre} · {item.anime.year}
                            </span>
                          </span>
                          <Icon name="chevron" className="ml-auto h-5 w-5" />
                        </Link>
                        {item.note && <p className="mt-4 text-sm leading-6 text-zinc-300">“{item.note}”</p>}
                        {item.likeCount > 0 && <p className="mt-2 text-xs text-zinc-400">♥ {item.likeCount}</p>}
                      </article>
                    ))}
                    <LoadMoreButton
                      hasMore={activity.nextCursor !== null}
                      pending={activity.pending}
                      error={activity.error}
                      onClick={() => activity.loadMore((cursor) => loadProfileActivityPage(profile.id, cursor))}
                    />
                  </div>
                ) : (
                  <div className="rounded-xl border border-dashed border-white/20 p-10 text-center">
                    <h3 className="text-lg font-semibold">No activity yet.</h3>
                    <p className="mt-3 text-sm text-zinc-300">
                      {own ? "Mark an episode as watched and it shows up here." : "Nothing to show yet."}
                    </p>
                  </div>
                )
              ) : tab === "Anime library" ? (
                <>
                  <div className="mb-5 flex flex-wrap gap-2">
                    {FILTERS.map((item) => (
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
                    {visibleLibrary.map((item) => {
                      const total = item.anime.episodes;
                      const busy = pending && busyId === item.anime.id;
                      return (
                        <div key={item.anime.id} className="flex w-full items-center gap-4 rounded-xl border border-white/10 bg-surface p-4">
                          <Link href={`/anime/${item.anime.id}`} className="focus-ring shrink-0 rounded">
                            <Poster show={item.anime} sizes="64px" className="h-24 w-16 rounded" />
                          </Link>
                          <div className="min-w-0 flex-1">
                            <Link href={`/anime/${item.anime.id}`} className="focus-ring rounded text-sm font-bold hover:underline">
                              {item.anime.title}
                            </Link>
                            <p className="mt-2 text-xs capitalize text-zinc-300">
                              {item.status} · {item.progress}
                              {total ? ` / ${total}` : ""} {item.anime.format === "MOVIE" ? "movie" : "episodes"}
                            </p>
                            {total > 0 && (
                              <progress aria-label={`${item.anime.title} progress`} value={item.progress} max={total} className="mt-3 h-1.5 w-full accent-crimson" />
                            )}
                          </div>
                          {own && (
                            <div className="flex shrink-0 gap-2">
                              <button
                                type="button"
                                aria-label={`Remove one watched episode of ${item.anime.title}`}
                                disabled={busy || item.progress <= 0}
                                onClick={() => changeProgress(item, -1)}
                                className={`${button} w-11 px-0 disabled:opacity-40`}
                              >
                                −
                              </button>
                              <button
                                type="button"
                                aria-label={`Mark the next episode of ${item.anime.title} watched`}
                                disabled={busy || (total > 0 && item.progress >= total)}
                                onClick={() => changeProgress(item, 1)}
                                className={`${button} w-11 px-0 disabled:opacity-40`}
                              >
                                +
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  {!visibleLibrary.length && (
                    <p className="py-8 text-sm text-zinc-300">
                      {library.length ? "No titles in this category yet." : own ? "Your library is empty. Save titles or mark episodes as watched." : "Nothing here yet."}
                    </p>
                  )}
                </>
              ) : (
                <div className="grid gap-4 md:grid-cols-2">
                  {achievements.map((item) => {
                    const earned = item.current >= item.goal;
                    const icon = (ICONS as readonly string[]).includes(item.icon) ? (item.icon as IconName) : "check";
                    return (
                      <article key={item.id} className={`rounded-xl border p-5 ${earned ? "border-gold/40 bg-gold/5" : "border-white/10 bg-surface"}`}>
                        <div className="mb-4 flex items-center justify-between gap-3">
                          <span className={`flex h-11 w-11 items-center justify-center rounded-lg ${earned ? "bg-gold/10 text-gold" : "bg-white/5 text-zinc-300"}`}>
                            <Icon name={icon} />
                          </span>
                          <span className={`text-xs font-semibold ${earned ? "text-gold" : "text-zinc-300"}`}>{earned ? "UNLOCKED" : "LOCKED"}</span>
                        </div>
                        <h3 className="text-base font-bold">{item.name}</h3>
                        <p className="mt-2 text-sm text-zinc-300">{item.description}</p>
                        <progress
                          aria-label={`${item.name}: ${item.current} of ${item.goal}`}
                          max={item.goal}
                          value={item.current}
                          className={`mt-5 h-2 w-full ${earned ? "accent-gold" : "accent-crimson"}`}
                        />
                        <p className="mt-2 text-xs text-zinc-300" suppressHydrationWarning>
                          {item.current} / {item.goal} ·{" "}
                          {earned
                            ? item.unlockedAt
                              ? `Unlocked ${new Date(item.unlockedAt).toLocaleDateString()}`
                              : "Achievement earned"
                            : `${item.goal - item.current} to go`}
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
                <p className="text-xs font-semibold tracking-widest text-blush">KEEP WATCHING</p>
                <h2 className="mt-3 text-lg font-bold">Pick up where you left off.</h2>
                <div className="mt-4 space-y-2">
                  {continueList.map((item) => (
                    <Link
                      key={item.anime.id}
                      href={`/watch/${item.anime.id}/${item.nextEpisode}`}
                      className="focus-ring flex min-h-11 w-full items-center gap-3 rounded-md p-2 text-left hover:bg-white/5"
                    >
                      <Icon name="play" className="h-4 w-4 shrink-0 text-crimson-soft" />
                      <span className="min-w-0 text-sm">
                        <span className="block truncate">{item.anime.title}</span>
                        <span className="block text-xs text-zinc-400">Episode {item.nextEpisode}</span>
                      </span>
                    </Link>
                  ))}
                </div>
                {!continueList.length && <p className="mt-3 text-sm text-zinc-300">Nothing in progress. Start something new from Discover.</p>}
              </section>
            )}
            <section className="rounded-xl border border-white/10 bg-surface p-5">
              <h2 className="text-lg font-bold">Recently completed</h2>
              <div className="mt-4 space-y-3">
                {completed.map((item) => (
                  <Link
                    key={item.anime.id}
                    href={`/anime/${item.anime.id}`}
                    className="focus-ring flex min-h-11 w-full items-center gap-3 rounded-md p-2 text-left hover:bg-white/5"
                  >
                    <Icon name="check" className="h-4 w-4 text-sage" />
                    <span className="text-sm">{item.anime.title}</span>
                  </Link>
                ))}
              </div>
              {!completed.length && <p className="mt-3 text-sm text-zinc-300">The first finish is still ahead.</p>}
            </section>
          </aside>
        </div>
      )}
    </>
  );
}
