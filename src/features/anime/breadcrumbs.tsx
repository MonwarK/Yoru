import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function Breadcrumbs({ id, title, episode }: { id: number; title: string; episode?: number }) {
  return (
    <nav aria-label="Breadcrumb" className="mb-5">
      <ol className="flex flex-wrap items-center gap-2 text-sm text-zinc-300">
        <li>
          <Link href="/" className="focus-ring flex min-h-11 items-center rounded px-2 hover:text-white">
            Discover
          </Link>
        </li>
        <li aria-hidden="true">
          <Icon name="chevron" className="h-4 w-4" />
        </li>
        <li className="min-w-0">
          {episode ? (
            <Link href={`/anime/${id}`} className="focus-ring flex min-h-11 max-w-80 items-center truncate rounded px-2 hover:text-white">
              {title}
            </Link>
          ) : (
            <span aria-current="page" className="block max-w-80 truncate px-2">
              {title}
            </span>
          )}
        </li>
        {episode && (
          <>
            <li aria-hidden="true">
              <Icon name="chevron" className="h-4 w-4" />
            </li>
            <li aria-current="page">Episode {episode}</li>
          </>
        )}
      </ol>
    </nav>
  );
}
