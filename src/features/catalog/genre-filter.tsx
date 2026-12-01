import Link from "next/link";
import { genres, type Genre } from "@/config/site";
import { pillStyles } from "@/components/ui/button-styles";

/** Genre pills. Each pill is a link, so filters are shareable URLs. */
export function GenreFilter({
  active,
  basePath,
  query = {},
  options = genres,
}: {
  active: Genre;
  basePath: string;
  /** Extra search params to preserve (e.g. the search term). */
  query?: Record<string, string | undefined>;
  options?: readonly Genre[];
}) {
  const hrefFor = (genre: Genre) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(query)) if (value) params.set(key, value);
    if (genre !== "All anime") params.set("genre", genre);
    const search = params.toString();
    return search ? `${basePath}?${search}` : basePath;
  };

  return (
    <div className="mb-8 flex gap-2 overflow-x-auto border-b border-white/10 pb-6">
      <nav aria-label="Anime genres" className="flex gap-2">
        {options.map((genre) => (
          <Link
            key={genre}
            href={hrefFor(genre)}
            scroll={false}
            aria-current={active === genre ? "page" : undefined}
            className={`${pillStyles.base} flex items-center ${active === genre ? pillStyles.active : pillStyles.inactive}`}
          >
            {genre}
          </Link>
        ))}
      </nav>
      <div className="ml-auto hidden shrink-0 items-center gap-2 pl-5 text-xs text-zinc-300 md:flex">
        <span className="h-1.5 w-1.5 rounded-full bg-[#a8c987]" />A new story awaits
      </div>
    </div>
  );
}
