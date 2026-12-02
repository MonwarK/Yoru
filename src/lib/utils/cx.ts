/** Join class names, skipping empty values. No conflict resolution: pass layout extras, not overrides. */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}
