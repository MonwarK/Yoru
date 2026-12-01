import Link from "next/link";
import { FallbackImage } from "@/components/ui/fallback-image";
import { Icon } from "@/components/ui/icon";

const heroGradient = <div className="absolute inset-0 -z-20 bg-gradient-to-br from-zinc-950 via-red-950 to-orange-950" />;

export function HomeHero() {
  return (
    <section className="relative isolate min-h-[590px] md:min-h-[610px]">
      <div className="absolute inset-0 -z-20">
        <FallbackImage
          src="/images/eclipse-hero.png"
          alt="A lone swordsman overlooking a misty Japanese village beneath a crimson eclipse"
          fill
          preload
          sizes="100vw"
          className="object-cover object-[62%_center]"
          fallback={heroGradient}
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-canvas/95 via-canvas/55 to-transparent" />
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-canvas via-transparent to-canvas/10" />

      <div className="mx-auto max-w-[1512px] px-6 pb-16 pt-20 md:px-10 md:pt-[88px] lg:px-14">
        <div className="mb-6 flex items-center gap-3 text-xs font-bold tracking-[0.2em]">
          <span className="h-2 w-2 rounded-full bg-[#ef4951]" />
          <span className="text-[#ff7279]">YOUR NEXT OBSESSION STARTS HERE</span>
        </div>
        <h1 className="max-w-2xl text-[54px] font-extrabold leading-[1.06] tracking-[-0.045em] md:text-[76px]">
          Not just anime.
          <br />A whole other<span className="block text-[#f04b54]">world.</span>
        </h1>
        <p className="mt-6 max-w-[405px] text-[15px] leading-7 text-zinc-300">
          Epic adventures. Unforgettable characters. Stories that stay with you. Find your next favorite, right here.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="#catalog"
            className="flex min-h-[50px] items-center gap-3 rounded-md bg-crimson px-6 text-sm font-semibold transition hover:bg-red-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <Icon name="play" className="h-4 w-4 fill-current" />
            Start exploring
          </a>
          <Link
            href="/#catalog"
            className="flex min-h-[50px] items-center gap-3 rounded-md border border-white/30 bg-white/5 px-6 text-sm font-semibold backdrop-blur-sm transition hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Browse all anime
            <Icon name="arrow" className="h-4 w-4" />
          </Link>
        </div>
        <ul className="mt-7 flex flex-wrap items-center gap-5 text-xs text-zinc-300">
          {["Handpicked stories", "Sub & dub discovery", "Your world, your pace"].map((item) => (
            <li key={item} className="flex items-center gap-1.5">
              <Icon name="check" className="h-3.5 w-3.5 text-red-400" />
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className="absolute bottom-12 right-14 hidden text-right lg:block">
        <p className="text-xs tracking-[0.25em] text-zinc-300">ENDLESS STORIES. ONE DESTINATION.</p>
        <div className="mt-4 flex justify-end gap-1.5">
          <span className="h-1 w-8 rounded bg-[#ef4951]" />
          <span className="h-1 w-2 rounded bg-white/40" />
          <span className="h-1 w-2 rounded bg-white/40" />
        </div>
      </div>
    </section>
  );
}
