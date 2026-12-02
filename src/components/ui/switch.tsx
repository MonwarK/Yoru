import type { ReactNode } from "react";
import { cx } from "@/lib/utils/cx";

/** On/off setting. Announced as a switch with its checked state. */
export function Switch({
  checked,
  onCheckedChange,
  children,
  disabled,
  className,
}: {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** The visible label. */
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onCheckedChange(!checked)}
      className={cx(
        "focus-ring flex min-h-12 w-full items-center justify-between gap-4 rounded-md border border-white/25 px-4 text-left text-sm disabled:cursor-not-allowed disabled:opacity-60",
        className,
      )}
    >
      {children}
      <span aria-hidden="true" className={cx("flex h-6 w-11 shrink-0 items-center rounded-full px-1 transition-colors", checked ? "bg-crimson" : "bg-zinc-600")}>
        <span className={cx("h-4 w-4 rounded-full bg-white transition-transform motion-reduce:transition-none", checked && "translate-x-5")} />
      </span>
    </button>
  );
}
