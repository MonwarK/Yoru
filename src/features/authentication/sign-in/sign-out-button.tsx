"use client";

import { useClerk } from "@clerk/nextjs";
import { useState } from "react";

export function SignOutButton({ className }: { className: string }) {
  const { signOut } = useClerk();
  const [pending, setPending] = useState(false);
  return (
    <button
      type="button"
      disabled={pending}
      onClick={async () => {
        setPending(true);
        await signOut({ redirectUrl: "/" });
      }}
      className={className}
    >
      {pending ? "Signing out…" : "Sign out"}
    </button>
  );
}
