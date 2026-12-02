import type { ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

const variants = {
  /** Highlights such as TRENDING. */
  accent: "bg-crimson-deep font-bold tracking-wide text-white",
  /** Fresh content such as NEW SEASON. */
  fresh: "bg-sage font-bold tracking-wide text-sage-ink",
  /** Neutral facts such as SUB | DUB or a format. */
  outline: "border border-white/25 text-zinc-300",
} as const;

const sizes = { md: "px-2 py-1", sm: "px-1" } as const;

export type BadgeVariant = keyof typeof variants;

/** Compact status label. */
export function Badge({
  variant = "outline",
  size = "md",
  className,
  children,
}: {
  variant?: BadgeVariant;
  size?: keyof typeof sizes;
  className?: string;
  children: ReactNode;
}) {
  return <span className={cx("inline-block rounded text-xs", variants[variant], sizes[size], className)}>{children}</span>;
}

/** Star score, e.g. "★ 8.7". */
export function Rating({ value, className }: { value: string; className?: string }) {
  return (
    <span className={cx("text-sm font-semibold", className)}>
      <span aria-hidden="true" className="mr-1 text-gold">
        ★
      </span>
      <span className="sr-only">Rated </span>
      {value}
    </span>
  );
}
