import { auth } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Wordmark } from "@/components/layout/wordmark";
import { getCurrentProfile, insertProfile, profileDraftFromClerk } from "@/features/authentication/profile/profile";
import { safeRedirect, validateProfile, type ProfileErrors } from "@/features/authentication/profile/profile-fields";
import { WelcomeForm } from "@/features/authentication/profile/welcome-form";

export const metadata: Metadata = { title: "Welcome to Yoru", robots: { index: false } };

/**
 * Every new account passes through here once. Email sign-ups already chose
 * a username, so their profile is created straight away; Google sign-ups
 * (or a username taken in the meantime) fill in the short form.
 */
export default function WelcomePage({ searchParams }: PageProps<"/welcome">) {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <Suspense fallback={<p role="status" className="text-sm text-zinc-300">Setting up your profile…</p>}>
        <Welcome searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Welcome({ searchParams }: Pick<PageProps<"/welcome">, "searchParams">) {
  await auth.protect();
  const rawNext = (await searchParams).next;
  const next = safeRedirect(Array.isArray(rawNext) ? rawNext[0] : rawNext);

  if (await getCurrentProfile()) redirect(next);

  const result = await profileDraftFromClerk();
  const draft = result?.draft ?? { handle: "", displayName: "", favoriteGenre: null };
  let errors: ProfileErrors = {};

  if (result?.complete) {
    const profile = validateProfile(draft);
    if (profile.ok) {
      const saved = await insertProfile(profile.value);
      if (saved.ok) redirect(next);
      errors = saved.errors;
    }
  }

  return (
    <div className="w-full rounded-2xl border border-white/15 bg-surface p-8">
      <Wordmark className="text-2xl" />
      <h1 className="mt-7 text-3xl font-bold">Make yourself at home.</h1>
      <p className="mt-3 text-sm leading-6 text-zinc-300">Pick how you’ll appear to friends. You can change your status any time.</p>
      <WelcomeForm
        next={next}
        initial={{
          errors,
          values: { handle: draft.handle, displayName: draft.displayName, favoriteGenre: draft.favoriteGenre ?? "" },
        }}
      />
    </div>
  );
}
