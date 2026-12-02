import type { ComponentProps } from "react";
import { cx } from "@/lib/utils/cx";
import { Icon, type IconName } from "./icon";

const variants = {
  /** Bordered, for standalone icon actions. */
  outline: "border border-white/25 hover:bg-white/10",
  /** No border, for toolbars and headers. */
  ghost: "hover:bg-white/10",
  /** Dark disc over artwork (e.g. save on a poster). */
  overlay: "bg-black/65 text-white hover:bg-red-600",
} as const;

const sizes = { md: "h-11 w-11", lg: "h-12 w-12" } as const;

/**
 * Round icon-only button. `label` is required: it's the accessible name,
 * since the icon alone says nothing to screen readers.
 */
export function IconButton({
  icon,
  label,
  variant = "outline",
  size = "md",
  iconClassName,
  className,
  type = "button",
  ...props
}: Omit<ComponentProps<"button">, "children" | "aria-label"> & {
  icon: IconName;
  label: string;
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  iconClassName?: string;
}) {
  return (
    <button
      type={type}
      aria-label={label}
      className={cx(
        "focus-ring flex shrink-0 items-center justify-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    >
      <Icon name={icon} className={iconClassName} />
    </button>
  );
}
