import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireProfile } from "@/features/authentication/profile";
import { mockPeople } from "@/features/social/mock-data";
import { findProfileByHandle, loadProfileView } from "@/features/social/profile-data";
import { SocialProfile } from "@/features/social/social-profile";
import { UserProfile } from "@/features/social/user-profile";

type Props = PageProps<"/profile/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  if (id === "me") return { title: "Your profile" };
  const person = mockPeople.find((item) => item.id === id);
  return { title: person?.name ?? `@${id}` };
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
 * The fictional demo people from the friends page keep their demo profiles.
 */
async function Profile({ params }: Pick<Props, "params">) {
  const { id } = await params;
  const viewer = await requireProfile(`/profile/${encodeURIComponent(id)}`);

  if (id === "me" || id === viewer.handle) {
    return <UserProfile view={await loadProfileView(viewer)} own />;
  }

  const other = await findProfileByHandle(id);
  if (other) return <UserProfile view={await loadProfileView(other)} own={false} />;

  if (mockPeople.some((person) => person.id === id)) {
    return (
      <Suspense fallback={loading}>
        <SocialProfile key={id} id={id} />
      </Suspense>
    );
  }
  notFound();
}
