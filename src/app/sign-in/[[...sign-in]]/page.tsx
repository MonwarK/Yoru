import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthPage } from "@/features/authentication/sign-in/auth-page";

export const metadata: Metadata = { title: "Sign in", robots: { index: false } };

export default function SignInPage() {
  return (
    <main className="flex min-h-[70vh] items-center justify-center px-4 py-12">
      <Suspense>
        <AuthPage mode="sign-in" />
      </Suspense>
    </main>
  );
}
