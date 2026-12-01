export function FriendAvatar({ person }: { person: { color: string; initials: string } }) {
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
