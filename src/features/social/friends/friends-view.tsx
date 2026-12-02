"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Poster } from "@/components/anime/poster";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/icon";
import { padEpisode } from "@/lib/utils/format";
import type { ActivityKind } from "./activity-page";
import { FriendAvatar } from "./friend-avatar";
import type { FriendsPageData, Relation } from "./friends-data";
import { LoadMoreButton } from "./load-more-button";
import { activityText, timeAgo, type PersonCard } from "./person";
import { acceptFriendRequest, loadFriendFeedPage, removeFriendship, searchPeople, sendFriendRequest, setActivityLike } from "./social-actions";
import { usePagedList } from "./use-paged-list";

const TABS = ["Activity", "My friends", "Requests", "Find friends"] as const;
type Tab = (typeof TABS)[number];
const ACTIVITY_TYPES = ["All activity", "Watched", "Started", "Completed"] as const;
type ActivityType = (typeof ACTIVITY_TYPES)[number];
const kindOf = (type: ActivityType): ActivityKind | null => (type === "All activity" ? null : (type.toLowerCase() as ActivityKind));
const tabId = (tab: string) => `social-tab-${tab.split(" ").join("-")}`;

const button = buttonStyles.outline;
const accentButton = buttonStyles.outlineAccent;

export function FriendsView({ data }: { data: FriendsPageData }) {
  const router = useRouter();
  const [now] = useState(() => Date.now());
  const [tab, setTab] = useState<Tab>("Activity");
  const [friendFilter, setFriendFilter] = useState("all");
  const [activityType, setActivityType] = useState<ActivityType>("All activity");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const [likes, setLikes] = useState<Record<string, { liked: boolean; count: number }>>({});
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<{ query: string; people: PersonCard[] } | null>(null);
  const searchTimer = useRef<number | undefined>(undefined);

  const { friends, incoming, outgoing, feed, suggestions } = data;
  const feedList = usePagedList(feed);
  const feedQuery = { friendId: friendFilter === "all" ? null : friendFilter, kind: kindOf(activityType) };

  /** Change the feed filters; the server filters, so this reloads the first page. */
  const changeFilter = (friend: string, type: ActivityType) => {
    if (friend === friendFilter && type === activityType) return;
    setFriendFilter(friend);
    setActivityType(type);
    feedList.reload(() => loadFriendFeedPage({ cursor: null, friendId: friend === "all" ? null : friend, kind: kindOf(type) }));
  };
  const relationOf = (id: string) =>
    friends.find((item) => item.person.id === id)
      ? "friend"
      : incoming.find((item) => item.person.id === id)
        ? "incoming"
        : outgoing.find((item) => item.person.id === id)
          ? "outgoing"
          : "none";
  const relationFor = (id: string): Relation | undefined =>
    friends.find((item) => item.person.id === id) ?? incoming.find((item) => item.person.id === id) ?? outgoing.find((item) => item.person.id === id);

  useEffect(() => () => window.clearTimeout(searchTimer.current), []);

  const run = (key: string, action: () => Promise<{ ok: true } | { ok: false; error: string }>, success: string) => {
    setBusy(key);
    setNotice("");
    startTransition(async () => {
      const result = await action();
      setBusy(null);
      setNotice(result.ok ? success : result.error);
      if (result.ok) router.refresh();
    });
  };

  const onSearch = (value: string) => {
    setQuery(value);
    window.clearTimeout(searchTimer.current);
    searchTimer.current = window.setTimeout(async () => {
      if (value.trim().length < 2) {
        setResults(null);
        return;
      }
      const result = await searchPeople(value);
      if (result.ok) setResults({ query: value, people: result.value });
      else setNotice(result.error);
    }, 300);
  };

  const toggleLike = (id: string, liked: boolean, count: number) => {
    const next = { liked: !liked, count: count + (liked ? -1 : 1) };
    setLikes((previous) => ({ ...previous, [id]: next }));
    startTransition(async () => {
      const result = await setActivityLike(id, !liked);
      if (!result.ok) {
        setLikes((previous) => ({ ...previous, [id]: { liked, count } }));
        setNotice(result.error);
      }
    });
  };

  const personActions = (person: PersonCard) => {
    const relation = relationFor(person.id);
    const state = relationOf(person.id);
    const isBusy = busy === person.id;
    return (
      <>
        <Link href={`/profile/${person.handle}`} className={`inline-flex items-center ${button}`}>
          View profile
        </Link>
        {state === "friend" && relation && (
          <button
            disabled={isBusy}
            onClick={() => {
              if (window.confirm(`Remove ${person.displayName} from your friends?`)) {
                run(person.id, () => removeFriendship(relation.friendshipId), `Removed ${person.displayName} from your friends.`);
              }
            }}
            className={button}
          >
            Remove friend
          </button>
        )}
        {state === "incoming" && relation && (
          <>
            <button disabled={isBusy} onClick={() => run(person.id, () => acceptFriendRequest(relation.friendshipId), `You and ${person.displayName} are now friends.`)} className={accentButton}>
              Accept request
            </button>
            <button disabled={isBusy} onClick={() => run(person.id, () => removeFriendship(relation.friendshipId), `Declined ${person.displayName}’s request.`)} className={button}>
              Decline
            </button>
          </>
        )}
        {state === "outgoing" && relation && (
          <button disabled={isBusy} onClick={() => run(person.id, () => removeFriendship(relation.friendshipId), `Cancelled your request to ${person.displayName}.`)} className={button}>
            Cancel request
          </button>
        )}
        {state === "none" && (
          <button
            disabled={isBusy}
            onClick={() =>
              run(
                person.id,
                async () => {
                  const result = await sendFriendRequest(person.id);
                  return result.ok ? { ok: true as const } : result;
                },
                `Friend request sent to ${person.displayName}.`,
              )
            }
            className={`${accentButton} flex items-center gap-2`}
          >
            <Icon name="plus" className="h-4 w-4" />
            Add friend
          </button>
        )}
      </>
    );
  };

  const visibleFeed = feedList.items;

  const peopleForTab: PersonCard[] =
    tab === "My friends"
      ? friends.map((item) => item.person)
      : tab === "Requests"
        ? [...incoming, ...outgoing].map((item) => item.person)
        : (results && results.query === query ? results.people : suggestions);

  const statusLine = (person: PersonCard) => {
    const state = relationOf(person.id);
    return state === "incoming" ? "Sent you a friend request" : state === "outgoing" ? "Request sent · Waiting for a reply" : state === "friend" ? "In your circle" : "On Yoru";
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs font-bold tracking-[0.22em] text-crimson-soft">GOOD STORIES ARE BETTER TOGETHER</p>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Find your people.</h1>
          <p className="mt-4 text-sm leading-7 text-zinc-300">Keep up with your circle. Discover your next obsession through theirs.</p>
        </div>
        <button onClick={() => setTab("Find friends")} className={`${accentButton} flex items-center gap-3`}>
          <Icon name="plus" />
          Find friends
        </button>
      </div>

      <div className="mt-7 flex flex-wrap gap-6 rounded-xl border border-white/10 bg-surface px-6 py-5">
        {(
          [
            [friends.length, "Friends"],
            [incoming.length, "Incoming requests"],
            [feed.total, "Activity updates"],
          ] as const
        ).map(([value, label]) => (
          <div key={label} className="flex items-baseline gap-2">
            <strong className="text-2xl">{value}</strong>
            <span className="text-sm text-zinc-300">{label}</span>
          </div>
        ))}
      </div>

      <p role="status" aria-live="polite" className="my-5 min-h-6 text-sm leading-6 text-zinc-300">
        {notice}
      </p>

      <div role="tablist" aria-label="Friends sections" className="mb-7 flex gap-5 overflow-x-auto border-b border-white/10">
        {TABS.map((item) => (
          <button
            key={item}
            id={tabId(item)}
            role="tab"
            aria-selected={tab === item}
            aria-controls="social-panel"
            onClick={() => setTab(item)}
            className={`focus-ring min-h-12 shrink-0 border-b-2 px-1 text-sm font-semibold ${tab === item ? "border-crimson text-white" : "border-transparent text-zinc-300"}`}
          >
            {item}
            {item === "Requests" && incoming.length > 0 && <span className="ml-2 rounded bg-crimson-deep px-1.5 py-0.5 text-xs">{incoming.length}</span>}
          </button>
        ))}
      </div>

      <div id="social-panel" role="tabpanel" aria-labelledby={tabId(tab)}>
        {tab === "Activity" ? (
          <div className="grid items-start gap-7 lg:grid-cols-[minmax(0,1fr)_300px]">
            <section className="min-w-0">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-xl font-bold">Around your world</h2>
                <label className="text-sm text-zinc-300">
                  Show
                  <select
                    value={activityType}
                    onChange={(event) => changeFilter(friendFilter, event.target.value as ActivityType)}
                    className="focus-ring ml-3 min-h-11 rounded-md border border-white/20 bg-elevated px-3 text-white"
                  >
                    {ACTIVITY_TYPES.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div aria-busy={feedList.pending || undefined} className={`space-y-4 ${feedList.pending ? "opacity-60" : ""}`}>
                {visibleFeed.map((item) => {
                  const like = likes[item.id] ?? { liked: item.liked, count: item.likeCount };
                  return (
                    <article key={item.id} className="rounded-xl border border-white/10 bg-surface p-5 md:p-6">
                      <div className="flex items-center gap-3">
                        <FriendAvatar person={item.person} />
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold">
                            <Link href={`/profile/${item.person.handle}`} className="focus-ring rounded hover:underline">
                              {item.person.displayName}
                            </Link>{" "}
                            <span className="font-normal text-zinc-300">{activityText(item)}</span>
                          </h3>
                          <time dateTime={item.createdAt} className="mt-1 block text-xs text-zinc-300" suppressHydrationWarning>
                            {timeAgo(item.createdAt, now)}
                          </time>
                        </div>
                      </div>
                      <Link
                        href={`/anime/${item.anime.id}`}
                        className="focus-ring mt-5 flex w-full min-w-0 items-center gap-4 rounded-lg border border-white/10 bg-canvas p-3 text-left hover:border-white/30"
                      >
                        <Poster show={item.anime} sizes="80px" className="h-28 w-20 shrink-0 rounded-md" />
                        <div className="min-w-0">
                          <span className="text-xs font-semibold tracking-wider text-crimson-soft">
                            {item.kind === "completed" ? "COMPLETED" : item.episode ? `EPISODE ${padEpisode(item.episode)}` : "STARTED"}
                          </span>
                          <h4 className="mt-2 text-base font-bold">{item.anime.title}</h4>
                          <p className="mt-2 text-sm text-zinc-300">
                            {item.anime.year} · {item.anime.genre}
                          </p>
                        </div>
                        <Icon name="chevron" className="ml-auto hidden h-5 w-5 sm:block" />
                      </Link>
                      {item.note && <p className="mt-4 text-sm leading-6 text-zinc-300">“{item.note}”</p>}
                      <button
                        aria-pressed={like.liked}
                        aria-label={`${like.liked ? "Unlike" : "Like"} ${item.person.displayName}'s update`}
                        onClick={() => toggleLike(item.id, like.liked, like.count)}
                        className={`focus-ring mt-3 flex min-h-11 items-center gap-2 rounded-md px-2 text-sm ${like.liked ? "text-crimson-soft" : "text-zinc-300"}`}
                      >
                        <span aria-hidden="true" className="text-xl">
                          {like.liked ? "♥" : "♡"}
                        </span>
                        {like.count}
                        <span>{like.liked ? "Liked" : "Like"}</span>
                      </button>
                    </article>
                  );
                })}
                {!visibleFeed.length && (
                  <div className="rounded-xl border border-dashed border-white/20 p-10 text-center">
                    <h3 className="text-lg font-semibold">A quiet moment in your world.</h3>
                    <p className="mt-3 text-sm text-zinc-300">
                      {friends.length ? "Try another filter, or check back after your friends watch something." : "Add friends to see what they’re watching."}
                    </p>
                    <button
                      onClick={() => {
                        changeFilter("all", "All activity");
                        setTab("Find friends");
                      }}
                      className={`mt-5 ${button}`}
                    >
                      Find friends
                    </button>
                  </div>
                )}
                <LoadMoreButton
                  hasMore={feedList.nextCursor !== null}
                  pending={feedList.pending}
                  error={feedList.error}
                  onClick={() => feedList.loadMore((cursor) => loadFriendFeedPage({ cursor, ...feedQuery }))}
                />
              </div>
            </section>

            <aside className="min-w-0 space-y-5">
              <section className="rounded-xl border border-white/10 bg-surface p-5">
                <h2 className="text-lg font-bold">
                  Your circle <span className="ml-1 text-sm font-normal text-zinc-300">{friends.length}</span>
                </h2>
                <button
                  aria-pressed={friendFilter === "all"}
                  onClick={() => changeFilter("all", activityType)}
                  className={`focus-ring mt-4 min-h-11 w-full rounded-md px-3 text-left text-sm ${friendFilter === "all" ? "bg-white/10" : "text-zinc-300"}`}
                >
                  Everyone’s activity
                </button>
                {friends.map(({ person }) => (
                  <button
                    key={person.id}
                    aria-pressed={friendFilter === person.id}
                    onClick={() => changeFilter(person.id, activityType)}
                    className={`focus-ring mt-2 flex min-h-14 w-full items-center gap-3 rounded-lg p-2 text-left ${friendFilter === person.id ? "bg-white/10" : "hover:bg-white/5"}`}
                  >
                    <FriendAvatar person={person} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{person.displayName}</span>
                      <span className="block text-xs text-zinc-300">@{person.handle}</span>
                    </span>
                  </button>
                ))}
                {!friends.length && <p className="mt-3 text-sm text-zinc-300">No friends yet.</p>}
              </section>
              <section className="rounded-xl border border-crimson-soft/20 bg-gradient-to-br from-wine to-surface p-5">
                <p className="text-xs font-bold tracking-widest text-blush">A BIGGER WORLD AWAITS</p>
                <h2 className="mt-3 text-lg font-bold">Different tastes. Great discoveries.</h2>
                <p className="mt-3 text-sm leading-6 text-zinc-300">Find people on Yoru by name or username.</p>
                <button onClick={() => setTab("Find friends")} className={`mt-4 flex items-center gap-2 ${button}`}>
                  Explore people
                  <Icon name="arrow" className="h-4 w-4" />
                </button>
              </section>
            </aside>
          </div>
        ) : (
          <section>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <h2 className="text-xl font-bold">
                {tab === "Find friends" ? (results && results.query === query ? "Search results" : "New on Yoru") : tab === "Requests" ? "Your invitations" : "Your anime circle"}
              </h2>
              {tab === "Find friends" && (
                <label className="flex w-full items-center gap-3 rounded-md border border-white/25 bg-surface px-3 focus-within:ring-2 focus-within:ring-crimson-soft sm:w-80">
                  <Icon name="search" />
                  <input
                    aria-label="Search people"
                    value={query}
                    onChange={(event) => onSearch(event.target.value)}
                    placeholder="Search name or username"
                    className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-none"
                  />
                </label>
              )}
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {peopleForTab.map((person) => (
                <article key={person.id} className="min-w-0 rounded-xl border border-white/10 bg-surface p-6">
                  <div className="flex items-center gap-3">
                    <FriendAvatar person={person} />
                    <div className="min-w-0">
                      <h3 className="text-base font-bold">{person.displayName}</h3>
                      <p className="mt-1 text-xs text-zinc-300">@{person.handle}</p>
                    </div>
                  </div>
                  <p className="mt-5 min-h-12 text-sm leading-6 text-zinc-300">{person.status || person.bio || "No status yet."}</p>
                  {person.favoriteGenre && (
                    <span className="mt-2 inline-block rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300">{person.favoriteGenre} fan</span>
                  )}
                  <p className="mb-3 mt-5 text-xs text-zinc-300">{statusLine(person)}</p>
                  <div className="flex flex-wrap gap-2">{personActions(person)}</div>
                </article>
              ))}
            </div>
            {!peopleForTab.length && (
              <div className="rounded-xl border border-dashed border-white/20 p-12 text-center">
                <h3 className="text-lg font-semibold">Nothing here just yet.</h3>
                <p className="mt-3 text-sm text-zinc-300">
                  {tab === "Find friends"
                    ? query.trim().length >= 2
                      ? "No one matches that name or username."
                      : "No one else is on Yoru yet. Invite a friend to join."
                    : tab === "Requests"
                      ? "You’re all caught up on requests."
                      : "Find people in the Find friends tab."}
                </p>
              </div>
            )}
          </section>
        )}
      </div>

      <Link href="/profile/me" className={`mt-8 inline-flex items-center gap-2 ${button}`}>
        <Icon name="user" className="h-4 w-4" />
        View your profile
      </Link>
    </>
  );
}
