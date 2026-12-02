import { FallbackImage } from "@/components/ui/fallback-image";

type AvatarPerson = { color: string; initials: string; avatarUrl?: string | null };

/**
 * A person's profile picture, or their initials on their colour when they
 * have none (or it fails to load). Decorative: the name is always shown next to it.
 */
export function FriendAvatar({
  person,
  className = "h-11 w-11 rounded-full text-sm",
  sizes = "44px",
}: {
  person: AvatarPerson;
  className?: string;
  sizes?: string;
}) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: person.color }}
      className={`relative flex shrink-0 items-center justify-center overflow-hidden font-bold text-white ${className}`}
    >
      {person.avatarUrl ? (
        <FallbackImage
          src={person.avatarUrl}
          alt=""
          fill
          sizes={sizes}
          // Local previews (blob: URLs) can't go through the image optimiser.
          unoptimized={person.avatarUrl.startsWith("blob:")}
          className="object-cover"
          fallback={person.initials}
        />
      ) : (
        person.initials
      )}
    </span>
  );
}
