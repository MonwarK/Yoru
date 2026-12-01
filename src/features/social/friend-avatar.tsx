import type { MockPerson } from "./mock-data";

export function FriendAvatar({ person }: { person: Pick<MockPerson, "color" | "initials"> }) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: person.color }}
      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
    >
      {person.initials}
    </span>
  );
}
