import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireProfile } from "@/features/authentication/profile/profile";
import { findProfileByHandle, loadProfileView } from "@/features/social/profile/profile-data";
import { UserProfile } from "@/features/social/profile/user-profile";

type Props = PageProps<"/profile/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  return { title: id === "me" ? "Your profile" : `@${id}` };
}

const loading = <p role="status" className="text-sm text-zinc-300">Loading profile…</p>;

export default function ProfilePage({ params }: Props) {
  return (
    <main className="mx-auto max-w-[1300px] px-5 pb-14 pt-5 md:px-10">
      <Suspense fallback={loading}>
        <Profile params={params} />
      </Suspense>
    </main>
  );
}

/**
 * /profile/me → your real profile (editable).
 * /profile/<username> → another user's real profile, as Row Level Security allows.
 */
async function Profile({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const viewer = await requireProfile(`/profile/${encodeURIComponent(id)}`);

  if (id === "me" || id === viewer.handle) {
    return <UserProfile view={await loadProfileView(viewer)} own />;
  }

  const other = await findProfileByHandle(id);
  if (other) return <UserProfile view={await loadProfileView(other)} own={false} />;
  notFound();
}
