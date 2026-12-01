export type IconName =
  | "search"
  | "play"
  | "plus"
  | "arrow"
  | "check"
  | "close"
  | "chevron"
  | "bookmark"
  | "user"
  | "volume";

const paths: Record<IconName, string> = {
  search: "m21 21-5-5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
  play: "m9 5 11 7-11 7Z",
  plus: "M12 5v14M5 12h14",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  check: "m5 12 4 4L19 6",
  close: "m6 6 12 12M6 18 18 6",
  chevron: "m9 5 7 7-7 7",
  bookmark: "M6 3h12v18l-6-4-6 4Z",
  user: "M20 21v-2a8 8 0 0 0-16 0v2M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  volume: "m11 5-6 5H2v4h3l6 5ZM16 9a5 5 0 0 1 0 6m3-9a9 9 0 0 1 0 12",
};

/** Yoru's rounded 24px stroke icon set, from the design library. */
export function Icon({ name, className = "h-5 w-5" }: { name: IconName; className?: string }) {
  return (
    <svg
      className={`${className} shrink-0`}
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
