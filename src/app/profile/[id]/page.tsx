import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { mockPeople } from "@/features/social/mock-data";
import { SocialProfile } from "@/features/social/social-profile";

type Props = PageProps<"/profile/[id]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const person = mockPeople.find((item) => item.id === id);
  return { title: id === "me" ? "Your profile" : (person?.name ?? "Profile") };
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

async function Profile({ params }: Pick<Props, "params">) {
  const { id } = await params;
  if (id !== "me" && !mockPeople.some((person) => person.id === id)) notFound();
  return (
    <Suspense fallback={loading}>
      <SocialProfile key={id} id={id} />
    </Suspense>
  );
}
