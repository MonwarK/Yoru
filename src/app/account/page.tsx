import type { Metadata } from "next";
import { Suspense } from "react";
import { AccountView } from "@/features/authentication/account-view";

export const metadata: Metadata = { title: "Your account" };

export default function AccountPage() {
  return (
    <main className="mx-auto min-h-[65vh] max-w-5xl px-6 py-16">
      <Suspense fallback={<p role="status" className="text-sm text-zinc-300">Loading your profile…</p>}>
        <AccountView />
      </Suspense>
    </main>
  );
}
