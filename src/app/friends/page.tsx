import type { Metadata } from "next";
import { Suspense } from "react";
import { requireProfile } from "@/features/authentication/profile/profile";
import { loadFriendsPage } from "@/features/social/friends/friends-data";
import { FriendsView } from "@/features/social/friends/friends-view";

export const metadata: Metadata = { title: "Friends" };

export default function FriendsPage() {
  return (
    <main className="mx-auto max-w-[1400px] px-5 py-10 md:px-10 md:py-14">
      <Suspense fallback={<p role="status" className="text-sm text-zinc-300">Loading your circle…</p>}>
        <Friends />
      </Suspense>
    </main>
  );
}

async function Friends() {
  const viewer = await requireProfile("/friends");
  return <FriendsView data={await loadFriendsPage(viewer)} />;
}
