"use client";

import { Icon } from "@/components/ui/icon";
import { useSignInDialog } from "@/features/authentication/sign-in-dialog";

/** Shown in place of the player for signed-out visitors. */
export function SignInToWatch() {
  const openSignIn = useSignInDialog();
  return (
    <div className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#08090d] px-5 text-center">
      <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-crimson/50 bg-crimson/10 text-crimson-soft">
        <Icon name="user" className="h-7 w-7" />
      </div>
      <h2 className="text-lg font-semibold md:text-2xl">Please sign in to watch.</h2>
      <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-300">Sign in or create a free account to start watching.</p>
      <button
        type="button"
        onClick={openSignIn}
        className="focus-ring mt-6 flex min-h-11 items-center gap-3 rounded-md bg-crimson px-5 text-sm font-semibold hover:bg-red-500"
      >
        Sign in
        <Icon name="arrow" className="h-4 w-4" />
      </button>
    </div>
  );
}
