"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { AuthMode } from "./sign-in-dialog";
import { safeRedirect } from "../profile/profile-fields";
import { SignInForm } from "./sign-in-form";
import { SignUpForm } from "./sign-up-form";

/**
 * Full-page sign-in / sign-up, used when a protected page sends a
 * signed-out visitor here. Clerk passes the page they wanted as
 * `redirect_url`; it is only followed when it is on this site.
 */
export function AuthPage({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isLoaded, isSignedIn } = useAuth();
  const rawRedirect = searchParams.get("redirect_url");
  const [redirectTo] = useState(() =>
    safeRedirect(rawRedirect, "/", typeof window === "undefined" ? undefined : window.location.origin),
  );

  useEffect(() => {
    if (isLoaded && isSignedIn) router.replace(redirectTo);
  }, [isLoaded, isSignedIn, redirectTo, router]);

  const switchMode = () => {
    const params = rawRedirect ? `?redirect_url=${encodeURIComponent(rawRedirect)}` : "";
    router.push(`${mode === "sign-in" ? "/sign-up" : "/sign-in"}${params}`);
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-white/15 bg-surface p-8">
      {mode === "sign-in" ? (
        <SignInForm redirectTo={redirectTo} onSwitchMode={switchMode} />
      ) : (
        <SignUpForm redirectTo={redirectTo} onSwitchMode={switchMode} />
      )}
    </div>
  );
}
