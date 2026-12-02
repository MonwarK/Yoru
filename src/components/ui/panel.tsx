import type { ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

/** Raised surface for grouping content. Padding is up to the caller. */
export function Panel({
  as: Element = "div",
  className,
  children,
}: {
  as?: "div" | "section" | "article" | "aside";
  className?: string;
  children: ReactNode;
}) {
  return <Element className={cx("rounded-xl border border-white/10 bg-surface", className)}>{children}</Element>;
}
