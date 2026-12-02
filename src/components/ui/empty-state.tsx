import type { ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

/**
 * What a list shows when there's nothing in it: a short title, an optional
 * explanation, and an optional next step (usually a `Button` or `ButtonLink`).
 */
export function EmptyState({
  title,
  description,
  action,
  size = "md",
  headingLevel: Heading = "h3",
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  size?: "md" | "lg";
  /** Match the surrounding outline (default `h3`). */
  headingLevel?: "h2" | "h3";
  className?: string;
}) {
  return (
    <div className={cx("rounded-xl border border-dashed border-white/20 text-center", size === "lg" ? "px-6 py-16" : "p-10", className)}>
      <Heading className={cx("font-semibold", size === "lg" ? "text-xl" : "text-lg")}>{title}</Heading>
      {description && <p className="mt-3 text-sm text-zinc-300">{description}</p>}
      {action && <div className={size === "lg" ? "mt-6" : "mt-5"}>{action}</div>}
    </div>
  );
}
