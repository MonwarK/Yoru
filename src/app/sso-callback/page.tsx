import { AuthenticateWithRedirectCallback } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Signing you in…", robots: { index: false } };

/** Google (OAuth) returns here; Clerk completes the sign-in and redirects onwards. */
export default function SsoCallbackPage() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-md px-6 py-20">
      <p role="status" className="text-sm text-zinc-300">
        Signing you in…
      </p>
      <AuthenticateWithRedirectCallback />
    </main>
  );
}
