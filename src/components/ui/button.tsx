import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/utils/cx";

const variants = {
  /** The main action on a screen. */
  primary: "bg-crimson font-semibold text-white hover:bg-crimson-deep",
  /** A strong action that sits beside others (e.g. "Add friend", "Accept"). */
  accent: "border border-crimson-deep bg-crimson-deep font-medium hover:bg-crimson-deeper",
  /** A visible secondary action. */
  secondary: "border border-white/30 font-semibold hover:bg-white/10",
  /** The everyday bordered button. */
  outline: "border border-white/20 font-medium hover:bg-white/10",
  /** Low-emphasis, text-like action. */
  quiet: "text-zinc-300 hover:bg-white/10 hover:text-white",
} as const;

const sizes = {
  md: "min-h-11 px-4",
  lg: "min-h-12 px-5",
} as const;

export type ButtonVariant = keyof typeof variants;
export type ButtonSize = keyof typeof sizes;
export type ButtonOptions = { variant?: ButtonVariant; size?: ButtonSize; className?: string };

/**
 * Classes for a button-styled element. Prefer `Button` / `ButtonLink`; use
 * this for other elements that must look like a button. `className` is for
 * layout extras (margins, width), not for overriding the variant.
 */
export function buttonClass({ variant = "outline", size = "md", className }: ButtonOptions = {}): string {
  return cx(
    "focus-ring inline-flex items-center justify-center gap-2 rounded-md text-sm transition disabled:cursor-not-allowed disabled:opacity-60 aria-disabled:cursor-not-allowed aria-disabled:opacity-60",
    variants[variant],
    sizes[size],
    className,
  );
}

/** Design-library button (`type="button"` unless set). */
export function Button({ variant, size, className, type = "button", ...props }: ComponentProps<"button"> & ButtonOptions) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}

/** A link that looks like a button (navigation, not an action). */
export function ButtonLink({ variant, size, className, ...props }: ComponentProps<typeof Link> & ButtonOptions) {
  return <Link className={buttonClass({ variant, size, className })} {...props} />;
}
