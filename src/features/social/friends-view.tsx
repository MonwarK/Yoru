"use client";

import Link from "next/link";
import { use, useState } from "react";
import { browser } from "react-dom";
import { Poster } from "@/components/anime/poster";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon } from "@/components/ui/icon";
import { previewCatalog } from "@/lib/anilist/preview-catalog";
import { useLocalStore } from "@/lib/storage/use-local-store";
import { padEpisode } from "@/lib/utils/format";
import { FriendAvatar } from "./friend-avatar";
import { mockActivities, mockPeople, type MockPerson } from "./mock-data";

type SocialState = { friends: string[]; incoming: string[]; pending: string[]; liked: string[] };
type FriendAction = "accept" | "decline" | "send" | "cancel" | "remove";

const INITIAL_SOCIAL: SocialState = { friends: ["aki", "mika", "ren"], incoming: ["yuki"], pending: [], liked: [] };
const TABS = ["Activity", "My friends", "Requests", "Find friends"] as const;
type Tab = (typeof TABS)[number];
const tabId = (tab: string) => `social-tab-${tab.split(" ").join("-")}`;

const button = buttonStyles.outline;
const accentButton = buttonStyles.outlineAccent;

export function FriendsView() {
  use(browser("Demo friendships are stored in this browser's localStorage."));
  const [now] = useState(() => Date.now());
  const [tab, setTab] = useState<Tab>("Activity");
  const [search, setSearch] = useState("");
  const [friend, setFriend] = useState("all");
  const [activityType, setActivityType] = useState("All activity");
  const [social, setSocial] = useLocalStore<SocialState>("yoru:social-demo", INITIAL_SOCIAL);
  const [notice, setNotice] = useState("Demo mode · All people and activity on this page are fictional.");

  const switchTab = (next: Tab) => {
    setTab(next);
    setSearch("");
  };

  const update = (id: string, action: FriendAction) => {
    const person = mockPeople.find((item) => item.id === id);
    if (!person) return;
    setSocial((previous) => ({
      ...previous,
      friends:
        action === "accept"
          ? [...new Set([...previous.friends, id])]
          : action === "remove"
            ? previous.friends.filter((item) => item !== id)
            : previous.friends,
      incoming: action === "accept" || action === "decline" ? previous.incoming.filter((item) => item !== id) : previous.incoming,
      pending:
        action === "send"
          ? [...new Set([...previous.pending, id])]
          : action === "cancel"
            ? previous.pending.filter((item) => item !== id)
            : previous.pending,
    }));
    if (action === "remove" && friend === id) setFriend("all");
    const messages: Record<FriendAction, string> = {
      accept: `You and ${person.name} are now demo friends.`,
      decline: `Declined ${person.name}’s demo request.`,
      send: `Demo request sent to ${person.name}. No real notification was sent.`,
      cancel: `Canceled your demo request to ${person.name}.`,
      remove: `Removed ${person.name} from your demo friends.`,
    };
    setNotice(`${messages[action]} · ${new Date().toLocaleTimeString()}`);
  };

  const friends = mockPeople.filter((person) => social.friends.includes(person.id));
  const feed = mockActivities.filter(
    (item) =>
      social.friends.includes(item.person) &&
      (friend === "all" || item.person === friend) &&
      (activityType === "All activity" || item.action === activityType.toLowerCase()),
  );
  const people = mockPeople.filter(
    (person) =>
      `${person.name} ${person.handle}`.toLowerCase().includes(search.toLowerCase()) &&
      (tab === "My friends"
        ? social.friends.includes(person.id)
        : tab === "Requests"
          ? social.incoming.includes(person.id) || social.pending.includes(person.id)
          : !social.friends.includes(person.id)),
  );

  const personActions = (person: MockPerson) => (
    <>
      <Link href={`/profile/${person.id}`} className={`inline-flex items-center ${button}`}>
        View profile
      </Link>
      {social.friends.includes(person.id) ? (
        <button onClick={() => update(person.id, "remove")} className={button}>
          Remove friend
        </button>
      ) : social.incoming.includes(person.id) ? (
        <>
          <button onClick={() => update(person.id, "accept")} className={accentButton}>
            Accept request
          </button>
          <button onClick={() => update(person.id, "decline")} className={button}>
            Decline
          </button>
        </>
      ) : social.pending.includes(person.id) ? (
        <button onClick={() => update(person.id, "cancel")} className={button}>
          Cancel request
        </button>
      ) : (
        <button onClick={() => update(person.id, "send")} className={`${accentButton} flex items-center gap-2`}>
          <Icon name="plus" className="h-4 w-4" />
          Add friend
        </button>
      )}
    </>
  );

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs font-bold tracking-[0.22em] text-crimson-soft">GOOD STORIES ARE BETTER TOGETHER</p>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Find your people.</h1>
          <p className="mt-4 text-sm leading-7 text-zinc-300">Keep up with your circle. Discover your next obsession through theirs.</p>
        </div>
        <button onClick={() => switchTab("Find friends")} className={`${accentButton} flex items-center gap-3`}>
          <Icon name="plus" />
          Find friends
        </button>
      </div>

      <div className="mt-7 flex flex-wrap gap-6 rounded-xl border border-white/10 bg-surface px-6 py-5">
        {(
          [
            [friends.length, "Friends"],
            [social.incoming.length, "Incoming requests"],
            [mockActivities.filter((item) => social.friends.includes(item.person)).length, "Activity updates"],
          ] as const
        ).map(([value, label]) => (
          <div key={label} className="flex items-baseline gap-2">
            <strong className="text-2xl">{value}</strong>
            <span className="text-sm text-zinc-300">{label}</span>
          </div>
        ))}
        <span className="ml-auto self-center rounded-full border border-crimson-soft/30 px-3 py-1 text-xs text-blush">MOCK SOCIAL PREVIEW</span>
      </div>

      <p role="status" className="my-5 min-h-6 text-sm leading-6 text-zinc-300">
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
            onClick={() => switchTab(item)}
            className={`focus-ring min-h-12 shrink-0 border-b-2 px-1 text-sm font-semibold ${
              tab === item ? "border-crimson text-white" : "border-transparent text-zinc-300"
            }`}
          >
            {item}
            {item === "Requests" && social.incoming.length > 0 && (
              <span className="ml-2 rounded bg-crimson-deep px-1.5 py-0.5 text-xs">{social.incoming.length}</span>
            )}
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
                    onChange={(event) => setActivityType(event.target.value)}
                    className="focus-ring ml-3 min-h-11 rounded-md border border-white/20 bg-elevated px-3 text-white"
                  >
                    {["All activity", "Watched", "Started", "Completed"].map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                </label>
              </div>
              <div className="space-y-4">
                {feed.map((item) => {
                  const person = mockPeople.find((candidate) => candidate.id === item.person);
                  const show = previewCatalog[item.show];
                  if (!person || !show) return null;
                  const liked = social.liked.includes(item.id);
                  return (
                    <article key={item.id} className="rounded-xl border border-white/10 bg-surface p-5 md:p-6">
                      <Link href={`/profile/${person.id}`} className="focus-ring mb-3 inline-flex min-h-11 items-center gap-2 rounded-md px-2 text-sm text-blush">
                        View {person.name.split(" ")[0]}’s profile
                        <Icon name="arrow" className="h-4 w-4" />
                      </Link>
                      <div className="flex items-center gap-3">
                        <FriendAvatar person={person} />
                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-semibold">
                            {person.name}{" "}
                            <span className="font-normal text-zinc-300">
                              {item.action === "watched"
                                ? `watched episode ${item.episode}`
                                : item.action === "completed"
                                  ? "completed an anime"
                                  : "started a new anime"}
                            </span>
                          </h3>
                          <time dateTime={new Date(now - item.minutes * 60000).toISOString()} className="mt-1 block text-xs text-zinc-300">
                            {item.minutes < 60 ? `${item.minutes}m` : `${Math.floor(item.minutes / 60)}h`} ago · Sample activity
                          </time>
                        </div>
                      </div>
                      <Link
                        href={`/anime/${show.id}`}
                        className="focus-ring mt-5 flex w-full min-w-0 items-center gap-4 rounded-lg border border-white/10 bg-canvas p-3 text-left hover:border-white/30"
                      >
                        <Poster show={show} sizes="80px" className="h-28 w-20 shrink-0 rounded-md" />
                        <div className="min-w-0">
                          <span className="text-xs font-semibold tracking-wider text-crimson-soft">
                            {item.action === "completed" ? "COMPLETED" : `EPISODE ${padEpisode(item.episode)}`}
                          </span>
                          <h4 className="mt-2 text-base font-bold">{show.title}</h4>
                          <p className="mt-2 text-sm text-zinc-300">
                            {show.year} · {show.genre}
                          </p>
                        </div>
                        <Icon name="chevron" className="ml-auto hidden h-5 w-5 sm:block" />
                      </Link>
                      <p className="mt-4 text-sm leading-6 text-zinc-300">“{item.note}”</p>
                      <button
                        aria-pressed={liked}
                        aria-label={`${liked ? "Unlike" : "Like"} ${person.name}'s update`}
                        onClick={() =>
                          setSocial((previous) => ({
                            ...previous,
                            liked: liked ? previous.liked.filter((id) => id !== item.id) : [...previous.liked, item.id],
                          }))
                        }
                        className={`focus-ring mt-3 flex min-h-11 items-center gap-2 rounded-md px-2 text-sm ${liked ? "text-crimson-soft" : "text-zinc-300"}`}
                      >
                        <span aria-hidden="true" className="text-xl">
                          {liked ? "♥" : "♡"}
                        </span>
                        {item.likes + (liked ? 1 : 0)}
                        <span>{liked ? "Liked" : "Like"}</span>
                      </button>
                    </article>
                  );
                })}
                {!feed.length && (
                  <div className="rounded-xl border border-dashed border-white/20 p-10 text-center">
                    <h3 className="text-lg font-semibold">A quiet moment in your world.</h3>
                    <p className="mt-3 text-sm text-zinc-300">Try another filter or add a demo friend to see their sample activity.</p>
                    <button
                      onClick={() => {
                        setFriend("all");
                        setActivityType("All activity");
                        switchTab("Find friends");
                      }}
                      className={`mt-5 ${button}`}
                    >
                      Find friends
                    </button>
                  </div>
                )}
              </div>
            </section>

            <aside className="min-w-0 space-y-5">
              <section className="rounded-xl border border-white/10 bg-surface p-5">
                <h2 className="text-lg font-bold">
                  Your circle <span className="ml-1 text-sm font-normal text-zinc-300">{friends.length}</span>
                </h2>
                <button
                  aria-pressed={friend === "all"}
                  onClick={() => setFriend("all")}
                  className={`focus-ring mt-4 min-h-11 w-full rounded-md px-3 text-left text-sm ${friend === "all" ? "bg-white/10" : "text-zinc-300"}`}
                >
                  Everyone’s activity
                </button>
                {friends.map((person) => (
                  <button
                    key={person.id}
                    aria-pressed={friend === person.id}
                    onClick={() => setFriend(person.id)}
                    className={`focus-ring mt-2 flex min-h-14 w-full items-center gap-3 rounded-lg p-2 text-left ${friend === person.id ? "bg-white/10" : "hover:bg-white/5"}`}
                  >
                    <FriendAvatar person={person} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{person.name}</span>
                      <span className="block text-xs text-zinc-300">@{person.handle}</span>
                    </span>
                  </button>
                ))}
              </section>
              <section className="rounded-xl border border-crimson-soft/20 bg-gradient-to-br from-wine to-surface p-5">
                <p className="text-xs font-bold tracking-widest text-blush">A BIGGER WORLD AWAITS</p>
                <h2 className="mt-3 text-lg font-bold">Different tastes. Great discoveries.</h2>
                <p className="mt-3 text-sm leading-6 text-zinc-300">Meet the rest of our fictional community and try sending a request.</p>
                <button onClick={() => switchTab("Find friends")} className={`mt-4 flex items-center gap-2 ${button}`}>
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
                {tab === "Find friends" ? "New stories start with new people." : tab === "Requests" ? "Your invitations" : "Your anime circle"}
              </h2>
              <label className="flex w-full items-center gap-3 rounded-md border border-white/25 bg-surface px-3 focus-within:ring-2 focus-within:ring-crimson-soft sm:w-80">
                <Icon name="search" />
                <input
                  aria-label="Search demo people"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or username"
                  className="min-h-11 w-full min-w-0 bg-transparent text-sm outline-none"
                />
              </label>
            </div>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {people.map((person) => {
                const favorite = previewCatalog[person.show];
                return (
                  <article key={person.id} className="min-w-0 rounded-xl border border-white/10 bg-surface p-6">
                    <div className="flex items-center gap-3">
                      <FriendAvatar person={person} />
                      <div className="min-w-0">
                        <h3 className="text-base font-bold">{person.name}</h3>
                        <p className="mt-1 text-xs text-zinc-300">@{person.handle}</p>
                      </div>
                    </div>
                    <p className="mt-5 min-h-12 text-sm leading-6 text-zinc-300">{person.bio}</p>
                    <span className="mt-2 inline-block rounded-full border border-white/15 px-3 py-1 text-xs text-zinc-300">{person.genre} fan</span>
                    <Link href={`/anime/${favorite.id}`} className="focus-ring mt-5 flex min-h-14 w-full items-center gap-2 rounded-md bg-white/5 p-3 text-left text-sm">
                      <Icon name="play" className="h-4 w-4 text-crimson-soft" />
                      <span className="min-w-0">
                        <span className="block text-xs text-zinc-300">Sample favorite</span>
                        {favorite.title}
                      </span>
                    </Link>
                    <p className="mb-3 mt-5 text-xs text-zinc-300">
                      {social.incoming.includes(person.id)
                        ? "Incoming request"
                        : social.pending.includes(person.id)
                          ? "Outgoing request · Awaiting response (demo)"
                          : social.friends.includes(person.id)
                            ? "In your circle"
                            : "Suggested demo member"}
                    </p>
                    <div className="flex flex-wrap gap-2">{personActions(person)}</div>
                  </article>
                );
              })}
            </div>
            {!people.length && (
              <div className="rounded-xl border border-dashed border-white/20 p-12 text-center">
                <h3 className="text-lg font-semibold">Nothing here just yet.</h3>
                <p className="mt-3 text-sm text-zinc-300">
                  {search
                    ? "Try a different name or username."
                    : tab === "Requests"
                      ? "You’re all caught up on demo requests."
                      : "Explore another tab to find your people."}
                </p>
              </div>
            )}
          </section>
        )}
      </div>

      <Link href="/profile/me" className={`mt-8 inline-flex items-center gap-2 ${button}`}>
        <Icon name="user" className="h-4 w-4" />
        View your demo profile
      </Link>
      <p className="mt-10 border-t border-white/10 pt-5 text-sm leading-6 text-zinc-300">
        Mock social experience. Requests, friendships, and likes are saved only in this browser. No real users are contacted, and sample watch activity is not synced with AniList.
      </p>
    </>
  );
}
