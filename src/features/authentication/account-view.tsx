"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { use } from "react";
import { browser } from "react-dom";
import { Icon } from "@/components/ui/icon";
import { useWatchlist } from "@/features/library/use-watchlist";
import { useSignInDialog } from "./sign-in-dialog";
import { useProfile } from "./use-profile";

export function AccountView() {
  use(browser("The demo profile is stored in this browser's localStorage."));
  const { profile, signOut } = useProfile();
  const { items } = useWatchlist();
  const openSignIn = useSignInDialog();
  const router = useRouter();

  if (!profile) {
    return (
      <>
        <h1 className="text-4xl font-bold">You’re not signed in.</h1>
        <p className="mt-4 text-zinc-300">Create a local demo profile to make yourself at home.</p>
        <button onClick={openSignIn} className="focus-ring mt-8 flex min-h-11 items-center gap-3 rounded-md bg-crimson px-5 text-sm font-semibold hover:bg-red-500">
          Sign in
          <Icon name="arrow" className="h-4 w-4" />
        </button>
      </>
    );
  }

  return (
    <>
      <p className="mb-3 text-sm font-semibold tracking-[0.2em] text-red-400">YOUR LITTLE CORNER OF YORU</p>
      <h1 className="text-4xl font-bold">Hey, {profile.name}.</h1>
      <p className="mt-4 text-zinc-300">The next great story is waiting for you.</p>
      <div className="mt-10 grid gap-6 md:grid-cols-2">
        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-7">
          <Icon name="user" className="mb-5 h-8 w-8 text-red-400" />
          <h2 className="text-xl font-semibold">Your profile</h2>
          <p className="mt-4 text-zinc-300">{profile.email}</p>
          <p className="mt-3 text-sm text-zinc-300">
            Demo profile · Saved only in this browser. No account or streaming subscription is created.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/profile/me" className="focus-ring flex min-h-11 items-center rounded-md border border-white/20 px-5 text-sm hover:bg-white/10">
              View demo social profile
            </Link>
            <button
              onClick={() => {
                signOut();
                router.push("/");
              }}
              className="focus-ring min-h-11 rounded-md border border-white/20 px-5 text-sm hover:bg-white/10"
            >
              Sign out
            </button>
          </div>
        </section>
        <section className="rounded-xl border border-white/10 bg-white/[0.03] p-7">
          <Icon name="bookmark" className="mb-5 h-8 w-8 text-red-400" />
          <h2 className="text-xl font-semibold">A world worth saving</h2>
          <p className="mt-4 text-zinc-300">
            {items.length} {items.length === 1 ? "title" : "titles"} on your watchlist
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
