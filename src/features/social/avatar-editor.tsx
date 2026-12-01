"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { AVATAR_SIZE, MAX_AVATAR_BYTES } from "./avatar";
import { removeAvatarAction, uploadAvatarAction } from "./avatar-actions";
import { FriendAvatar } from "./friend-avatar";

const avatarClass = "h-20 w-20 rounded-2xl border-4 border-surface text-2xl font-extrabold";

/** Your own profile picture: click it to upload a new one, or remove it. */
export function AvatarEditor({
  person,
  onNotice,
}: {
  person: { color: string; initials: string; avatarUrl: string | null };
  onNotice: (message: string) => void;
}) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [avatarUrl, setAvatarUrl] = useState(person.avatarUrl);
  const [pending, startTransition] = useTransition();

  const choose = async (file: File | undefined) => {
    if (input.current) input.current.value = "";
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      onNotice("Choose an image file.");
      return;
    }

    let blob: Blob;
    try {
      blob = await squareImage(file, AVATAR_SIZE);
    } catch {
      onNotice("We couldn’t read that image. Try a PNG, JPEG or WebP.");
      return;
    }
    if (blob.size > MAX_AVATAR_BYTES) {
      onNotice("That image is too large. Try a smaller one.");
      return;
    }

    const previous = avatarUrl;
    const preview = URL.createObjectURL(blob);
    setAvatarUrl(preview);
    onNotice("Uploading your picture…");
    startTransition(async () => {
      const form = new FormData();
      form.append("avatar", blob, "avatar");
      const result = await uploadAvatarAction(form);
      URL.revokeObjectURL(preview);
      if (result.ok) {
        setAvatarUrl(result.value.avatarUrl);
        onNotice("Profile picture updated.");
        router.refresh();
      } else {
        setAvatarUrl(previous);
        onNotice(result.error);
      }
    });
  };

  const remove = () => {
    const previous = avatarUrl;
    setAvatarUrl(null);
    startTransition(async () => {
      const result = await removeAvatarAction();
      if (result.ok) {
        onNotice("Profile picture removed.");
        router.refresh();
      } else {
        setAvatarUrl(previous);
        onNotice(result.error);
      }
    });
  };

  return (
    <div className="-mt-8 mb-5 flex items-end gap-3">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={pending}
        aria-label={avatarUrl ? "Change profile picture" : "Add a profile picture"}
        className="focus-ring group relative rounded-2xl disabled:cursor-wait"
      >
        <FriendAvatar person={{ ...person, avatarUrl }} className={avatarClass} sizes="80px" />
        <span
          aria-hidden="true"
          className={`absolute inset-1 flex items-center justify-center rounded-xl bg-black/60 text-xs font-semibold transition-opacity ${
            pending ? "opacity-100" : "opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"
          }`}
        >
          {pending ? "Saving…" : "Change"}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/png,image/jpeg,image/webp"
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => void choose(event.target.files?.[0])}
      />
      {avatarUrl && (
        <button type="button" onClick={remove} disabled={pending} className="focus-ring mb-1 min-h-11 rounded-md px-2 text-xs text-zinc-300 hover:text-white disabled:opacity-60">
          Remove picture
        </button>
      )}
    </div>
  );
}

/** Centre-crop to a square and scale to `size`px, as WebP (JPEG where the browser can't encode WebP). */
async function squareImage(file: File, size: number): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const side = Math.min(bitmap.width, bitmap.height);
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = Math.min(size, side);
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  context.drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, canvas.width, canvas.height);
  bitmap.close();

  const encode = (type: string) => new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, 0.9));
  const webp = await encode("image/webp");
  if (webp?.type === "image/webp") return webp;
  const jpeg = await encode("image/jpeg");
  if (!jpeg) throw new Error("Could not encode image");
  return jpeg;
}
