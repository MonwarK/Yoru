import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import type { Profile } from "./profile";
import { SignOutButton } from "./sign-out-button";

const outlineButton = "focus-ring flex min-h-11 items-center rounded-md border border-white/20 px-5 text-sm hover:bg-white/10";

export function AccountView({ profile, email, watchlistCount }: { profile: Profile; email: string | null; watchlistCount: number }) {
  return (
    <>
      <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-red-400">YOUR LITTLE CORNER OF YORU</p>
      <h1 className="text-4xl font-bold">Hey, {profile.display_name}.</h1>
      <p className="mt-4 text-zinc-300">The next great story is waiting for you.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-7">
          <Icon name="user" className="mb-5 h-8 w-8 text-red-400" />
          <h2 className="text-xl font-semibold">Your profile</h2>
          <p className="mt-4 text-zinc-300">@{profile.handle}</p>
          {email && <p className="mt-1 text-sm text-zinc-300">{email}</p>}
          <p className="mt-3 text-sm text-zinc-300">
            {profile.favorite_genre ? `${profile.favorite_genre} fan · ` : ""}
            Profile visible to {profile.profile_visibility === "public" ? "everyone on Yoru" : profile.profile_visibility === "friends" ? "friends" : "only you"}
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/profile/me" className={outlineButton}>
              View your profile
            </Link>
            <SignOutButton className={`${outlineButton} disabled:opacity-60`} />
          </div>
        </section>
        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-7">
          <Icon name="bookmark" className="mb-5 h-8 w-8 text-red-400" />
          <h2 className="text-xl font-semibold">A world worth saving</h2>
          <p className="mt-4 text-zinc-300">
            {watchlistCount} {watchlistCount === 1 ? "title" : "titles"} on your watchlist
          </p>
          <Link href="/watchlist" className="focus-ring mt-6 inline-flex min-h-11 items-center gap-3 rounded-md bg-red-500 px-5 text-sm font-semibold">
            Explore my watchlist
            <Icon name="arrow" />
          </Link>
        </section>
      </div>
    </>
  );
}
