import type { ComponentProps } from "react";
import { cx } from "@/lib/utils/cx";
import { Icon } from "./icon";

/**
 * Search input with a leading icon and an optional clear button. `label` is
 * always the accessible name; set `hideLabel` when the context makes it
 * obvious. Extra props go to the `<input>`.
 */
export function SearchField({
  label,
  hideLabel = false,
  value,
  onValueChange,
  onClear,
  clearLabel = "Clear search",
  size = "lg",
  surface = "translucent",
  className,
  ...inputProps
}: Omit<ComponentProps<"input">, "value" | "onChange" | "size" | "type"> & {
  label: string;
  hideLabel?: boolean;
  value: string;
  onValueChange: (value: string) => void;
  /** Shows a clear button while there's text. */
  onClear?: () => void;
  clearLabel?: string;
  size?: "md" | "lg";
  surface?: "translucent" | "solid";
}) {
  return (
    <label className={cx("block text-sm font-medium", className)}>
      <span className={hideLabel ? "sr-only" : "mb-3 block"}>{label}</span>
      <span
        className={cx(
          "flex items-center gap-3 rounded-md border border-white/25 px-4 focus-within:ring-2 focus-within:ring-crimson-soft",
          surface === "solid" ? "bg-surface" : "bg-white/5",
        )}
      >
        <Icon name="search" />
        <input
          type="search"
          value={value}
          onChange={(event) => onValueChange(event.target.value)}
          className={cx(
            "w-full min-w-0 bg-transparent text-sm font-normal outline-none [&::-webkit-search-cancel-button]:hidden",
            size === "lg" ? "min-h-12" : "min-h-11",
          )}
          {...inputProps}
        />
        {onClear && value && (
          <button type="button" aria-label={clearLabel} onClick={onClear} className="focus-ring -mr-2 flex h-11 w-11 shrink-0 items-center justify-center">
            <Icon name="close" />
          </button>
        )}
      </span>
    </label>
  );
}
