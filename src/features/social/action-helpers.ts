import "server-only";

import { auth } from "@clerk/nextjs/server";

/** What social server actions return to the browser. */
export type Result<T = null> = { ok: true; value: T } | { ok: false; error: string };

/** Clerk user IDs (e.g. `user_2abc…`). */
export const USER_ID = /^[A-Za-z0-9_]{1,100}$/;
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** The signed-in user's ID, or `null`. */
export async function signedIn() {
  const { userId } = await auth();
  return userId;
}

/** Log a failed step server-side and give the browser a friendly message. */
export function fail(step: string, error: { code?: string; message: string }, message: string): { ok: false; error: string } {
  console.error(`social ${step} failed`, error.code, error.message);
  return { ok: false, error: message };
}
