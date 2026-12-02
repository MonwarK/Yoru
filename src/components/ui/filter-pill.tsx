import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/utils/cx";

function pillClass(active: boolean, className?: string) {
  return cx(
    "focus-ring flex min-h-11 shrink-0 items-center rounded-full px-5 text-sm font-medium transition",
    active ? "bg-crimson text-white" : "bg-pill text-zinc-300 hover:bg-pill-hover",
    className,
  );
}

/** Filter pill that changes state on the page (announced as pressed). */
export function FilterPill({ active, className, type = "button", ...props }: ComponentProps<"button"> & { active: boolean }) {
  return <button type={type} aria-pressed={active} className={pillClass(active, className)} {...props} />;
}

/** Filter pill that navigates (e.g. to `?genre=…`), so the filter is a shareable URL. */
export function FilterPillLink({ active, className, ...props }: ComponentProps<typeof Link> & { active: boolean }) {
  return <Link aria-current={active ? "page" : undefined} className={pillClass(active, className)} {...props} />;
}
