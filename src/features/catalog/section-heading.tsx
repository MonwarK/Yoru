import Link from "next/link";
import { Icon } from "@/components/ui/icon";

export function SectionHeading({
  title,
  description,
  trending,
  viewAllHref,
}: {
  title: string;
  description: string;
  trending?: boolean;
  viewAllHref?: string;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="flex items-center gap-3 text-[25px] font-bold tracking-tight">
          <span className="h-6 w-[3px] rounded-full bg-[#f04a52]" />
          {title}
          {trending && <span className="text-xl text-[#f05b49]">↗</span>}
        </h2>
        <p className="mt-2 text-sm text-zinc-300">{description}</p>
      </div>
      {viewAllHref && (
        <Link
          href={viewAllHref}
          className="focus-ring flex min-h-11 shrink-0 items-center gap-2 text-sm text-zinc-300 hover:text-white"
        >
          View all
          <Icon name="chevron" className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
