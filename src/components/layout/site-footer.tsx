import { cacheLife } from "next/cache";
import { Wordmark } from "./wordmark";

async function CurrentYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export function SiteFooter() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto flex max-w-[1512px] flex-col items-start justify-between gap-5 px-6 py-8 text-sm text-zinc-300 md:flex-row md:flex-wrap md:items-center md:px-10 lg:px-14">
        <div className="flex items-center gap-4">
          <Wordmark />
          <span>A little escape. An endless world.</span>
        </div>
        <p className="text-xs">
          © <CurrentYear /> Yoru · Anime discovery demo. No streaming rights implied.
        </p>
      </div>
    </footer>
  );
}
