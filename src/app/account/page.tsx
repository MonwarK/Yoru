import { currentUser } from "@clerk/nextjs/server";
import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountView } from "@/features/authentication/profile/account-view";
import { requireProfile } from "@/features/authentication/profile/profile";
import { countWatchlist } from "@/features/library/library-server";

export const metadata: Metadata = { title: "Your account" };

export default function AccountPage() {
  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl px-6 py-16">
      <Suspense fallback={<p role="status" className="text-sm text-zinc-300">Loading your profile…</p>}>
        <Account />
      </Suspense>
    </main>
  );
}

async function Account() {
  const profile = await requireProfile("/account");
  const [user, watchlistCount] = await Promise.all([currentUser(), countWatchlist(profile.id)]);
  return (
    <AccountView profile={profile} email={user?.primaryEmailAddress?.emailAddress ?? null} watchlistCount={watchlistCount} />
  );
}
