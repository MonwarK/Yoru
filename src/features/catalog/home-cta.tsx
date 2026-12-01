"use client";

import Link from "next/link";
import { Icon } from "@/components/ui/icon";
import { useSignInDialog } from "@/features/authentication/sign-in-dialog";
import { useProfile } from "@/features/authentication/use-profile";

const ctaClass =
  "focus-ring flex min-h-12 shrink-0 items-center justify-center gap-4 rounded-md bg-crimson px-6 text-sm font-semibold hover:bg-red-500";

export function HomeCta() {
  const { profile } = useProfile();
  const openSignIn = useSignInDialog();
  return (
    <section className="relative mt-14 flex flex-col justify-between gap-7 overflow-hidden rounded-xl border border-white/10 bg-gradient-to-r from-wine to-[#17171e] p-7 md:flex-row md:items-center md:p-9">
      <div>
        <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-crimson-soft">LESS SCROLLING. MORE DISCOVERING.</p>
        <h2 className="text-2xl font-bold tracking-tight">Your next favorite is already here.</h2>
        <p className="mt-2 text-sm text-zinc-300">Build your watchlist. Find your people. Make yourself at home.</p>
      </div>
      {profile ? (
        <Link href="/watchlist" className={ctaClass}>
          Open your watchlist
          <Icon name="arrow" className="h-4 w-4" />
        </Link>
      ) : (
        <button onClick={openSignIn} className={ctaClass}>
          Find your world
          <Icon name="arrow" className="h-4 w-4" />
        </button>
      )}
    </section>
  );
}
