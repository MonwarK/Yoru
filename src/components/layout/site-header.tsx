"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { mainNav } from "@/config/site";
import { useAuth, useUser } from "@clerk/nextjs";
import { useAuthDialog } from "@/features/authentication/sign-in/sign-in-dialog";

function isActive(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname();
  return mainNav.map((item) => {
    const active = isActive(pathname, item.href);
    return variant === "desktop" ? (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`focus-ring relative flex h-full min-h-11 items-center text-sm transition hover:text-white ${
          active
            ? "font-semibold text-white after:absolute after:inset-x-0 after:bottom-0 after:h-[3px] after:bg-[#ed454d]"
            : "text-zinc-300"
        }`}
      >
        {item.label}
      </Link>
    ) : (
      <Link
        key={item.href}
        href={item.href}
        aria-current={active ? "page" : undefined}
        className={`focus-ring flex min-h-11 shrink-0 items-center rounded px-2 text-sm ${active ? "text-red-400" : "text-zinc-300"}`}
      >
        {item.label}
      </Link>
    );
  });
}

/** Static nav used while the active route is resolving. */
function NavFallback({ variant }: { variant: "desktop" | "mobile" }) {
  return mainNav.map((item) => (
    <Link
      key={item.href}
      href={item.href}
      className={`focus-ring flex min-h-11 items-center text-sm text-zinc-300 ${variant === "mobile" ? "shrink-0 rounded px-2" : "h-full"}`}
    >
      {item.label}
    </Link>
  ));
}

function SearchPanel({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(() => (pathname === "/search" ? (searchParams.get("q") ?? "") : ""));
  const input = useRef<HTMLInputElement>(null);
  const timer = useRef<number | undefined>(undefined);

  useEffect(() => {
    input.current?.focus();
    return () => window.clearTimeout(timer.current);
  }, []);

  const update = (value: string) => {
    setQuery(value);
    window.clearTimeout(timer.current);
    // Debounced, like the design prototype, to stay inside AniList rate limits.
    timer.current = window.setTimeout(() => {
      const params = new URLSearchParams(pathname === "/search" ? searchParams.toString() : "");
      if (value.trim()) params.set("q", value.trim());
      else params.delete("q");
      const href = params.size ? `/search?${params}` : "/search";
      if (pathname === "/search") router.replace(href, { scroll: false });
      else router.push(href);
    }, 350);
  };

  return (
    <div className="mx-auto max-w-[1400px] px-6 pb-5">
      <form
        role="search"
        onSubmit={(event) => event.preventDefault()}
        className="flex items-center gap-3 rounded-lg border border-white/20 bg-white/5 px-4 focus-within:ring-2 focus-within:ring-crimson-soft"
      >
        <Icon name="search" />
        <input
          ref={input}
          type="search"
          aria-label="Search anime titles"
          placeholder="Find your next favorite anime..."
          value={query}
          onChange={(event) => update(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === "Escape") onClose();
          }}
          className="min-h-12 w-full bg-transparent text-sm outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        <button type="button" onClick={onClose} aria-label="Close search" className="focus-ring flex h-11 w-11 items-center justify-center">
          <Icon name="close" />
        </button>
      </form>
    </div>
  );
}

function AccountActions() {
  const { isLoaded, isSignedIn } = useAuth();
  const { user } = useUser();
  const openAuth = useAuthDialog();
  const ctaClass =
    "focus-ring hidden min-h-11 items-center gap-3 rounded-md bg-[#ed454d] px-5 text-sm font-semibold transition hover:bg-red-500 sm:flex";

  // Reserve the space while Clerk loads so the header doesn't jump.
  if (!isLoaded) return <span aria-hidden="true" className="min-h-11 w-24 sm:w-64" />;

  if (!isSignedIn) {
    return (
      <>
        <button onClick={() => openAuth("sign-in")} className="focus-ring min-h-11 px-2 text-sm font-medium">
          Sign in
        </button>
        <button onClick={() => openAuth("sign-up")} className={ctaClass}>
          Join the adventure
          <Icon name="arrow" className="h-4 w-4" />
        </button>
      </>
    );
  }
  return (
    <>
      <Link href="/account" className="focus-ring flex min-h-11 items-center px-2 text-sm font-medium">
        {user?.firstName || "Your account"}
      </Link>
      <Link href="/watchlist" className={ctaClass}>
        My watchlist
        <Icon name="arrow" className="h-4 w-4" />
      </Link>
    </>
  );
}

export function SiteHeader() {
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="relative z-20 border-b border-white/[0.07] bg-canvas">
      <div className="mx-auto flex h-[86px] max-w-[1512px] items-center gap-8 px-5 md:px-10 lg:px-14">
        <Link href="/" aria-label="Yoru home" className="focus-ring flex min-h-11 shrink-0 items-center gap-2.5">
          <span className="relative text-[32px] font-black leading-none text-[#ee454d]">夜</span>
          <span className="text-[27px] font-extrabold tracking-[0.14em]">
            yoru<span className="text-[#ee454d]">.</span>
          </span>
        </Link>
        <nav aria-label="Main navigation" className="ml-4 hidden h-full items-center gap-6 xl:flex">
          <Suspense fallback={<NavFallback variant="desktop" />}>
            <NavLinks variant="desktop" />
          </Suspense>
        </nav>
        <div className="ml-auto flex items-center gap-2 md:gap-5">
          <button
            aria-label="Search anime"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((open) => !open)}
            className="focus-ring flex h-11 w-11 items-center justify-center rounded-full hover:bg-white/10"
          >
            <Icon name="search" />
          </button>
          <span className="mr-1 hidden h-5 w-px bg-white/15 md:block" />
          <AccountActions />
        </div>
      </div>
      <nav aria-label="Mobile navigation" className="flex justify-around gap-1 overflow-x-auto border-t border-white/10 px-2 xl:hidden">
        <Suspense fallback={<NavFallback variant="mobile" />}>
          <NavLinks variant="mobile" />
        </Suspense>
      </nav>
      {searchOpen && (
        <Suspense>
          <SearchPanel onClose={() => setSearchOpen(false)} />
        </Suspense>
      )}
    </header>
  );
}
