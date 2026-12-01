import { FallbackImage } from "@/components/ui/fallback-image";
import type { AnimeSummary } from "@/lib/anilist/types";

type PosterProps = {
  show: Pick<AnimeSummary, "title" | "image" | "color">;
  /** Sizing/positioning classes for the poster box. It must have a size. */
  className?: string;
  imageClassName?: string;
  sizes: string;
  preload?: boolean;
};

/** Cover art with the illustrated fallback from the design when the image fails. */
export function Poster({ show, className = "", imageClassName = "", sizes, preload }: PosterProps) {
  return (
    <span className={`relative block overflow-hidden ${className}`}>
      <FallbackImage
        src={show.image}
        alt={`${show.title} poster`}
        fill
        sizes={sizes}
        preload={preload}
        className={`object-cover ${imageClassName}`}
        fallback={
          <span style={{ background: show.color }} className="flex h-full w-full items-center justify-center p-6">
            <svg viewBox="0 0 160 230" className="h-full w-full" role="img" aria-label={show.title}>
              <circle cx="80" cy="70" r="42" fill="#ffffff22" />
              <path d="m0 220 80-120 80 120" fill="#00000044" />
              <text x="80" y="180" fill="white" textAnchor="middle" fontSize="14">
                {show.title.split(":")[0]}
              </text>
            </svg>
          </span>
        }
      />
    </span>
  );
}
