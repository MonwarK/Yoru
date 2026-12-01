/** Shared button class recipes from the design library (section 03). */
export const buttonStyles = {
  primary:
    "focus-ring flex min-h-12 items-center justify-center gap-3 rounded-md bg-crimson px-5 text-sm font-semibold transition hover:bg-red-500",
  primaryDeep:
    "focus-ring flex min-h-12 items-center gap-3 rounded-md bg-crimson-deep px-5 text-sm font-semibold hover:bg-crimson-deeper",
  outline:
    "focus-ring min-h-11 rounded-md border border-white/20 px-4 text-sm font-medium hover:bg-white/10",
  outlineAccent:
    "focus-ring min-h-11 rounded-md border border-crimson-deep bg-crimson-deep px-4 text-sm font-medium hover:bg-crimson-deeper",
  quiet:
    "focus-ring flex min-h-12 items-center gap-2 rounded-md px-4 text-sm text-zinc-300 hover:bg-white/10 hover:text-white",
} as const;

export const pillStyles = {
  base: "focus-ring min-h-11 shrink-0 rounded-full px-5 text-sm font-medium transition",
  active: "bg-crimson text-white",
  inactive: "bg-elevated text-zinc-300 hover:bg-[#292a31]",
} as const;
