"use client";

import { useLocalStore } from "@/lib/storage/use-local-store";

export type DemoProfile = { name: string; email: string };

/**
 * Local demo profile from the sign-in dialog. Not an account: nothing is
 * sent to a server. To be replaced by Supabase Auth.
 */
export function useProfile() {
  const [profile, setProfile] = useLocalStore<DemoProfile | null>("yoru:profile", null);
  return { profile, signIn: setProfile, signOut: () => setProfile(null) };
}
