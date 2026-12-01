"use client";

import { useState, type ReactNode } from "react";
import { AnimeCard, CardSaveButton } from "@/components/anime/anime-card";
import { buttonStyles } from "@/components/ui/button-styles";
import { Icon, type IconName } from "@/components/ui/icon";
import { genres } from "@/config/site";
import { useSignInDialog } from "@/features/authentication/sign-in-dialog";
import { previewCatalog } from "@/lib/anilist/preview-catalog";

const palette = [
  { name: "Canvas", hex: "#0D0E12" },
  { name: "Surface", hex: "#15161D" },
  { name: "Elevated", hex: "#191A20" },
  { name: "Crimson", hex: "#EC454D" },
  { name: "Soft white", hex: "#D4D4D8" },
  { name: "Sage", hex: "#D9EFB1" },
];

const typeScale = [
  { label: "Display / Extra bold", text: "A whole other world.", style: "text-4xl font-extrabold tracking-tight md:text-5xl" },
  { label: "Heading / Bold", text: "Stories that stay with you.", style: "text-2xl font-bold tracking-tight" },
  { label: "Body / Regular", text: "Epic adventures. Unforgettable characters. Find your next favorite, right here.", style: "text-base leading-7 text-zinc-300" },
  { label: "Label / Semibold", text: "YOUR NEXT OBSESSION STARTS HERE", style: "text-xs font-semibold tracking-[0.2em] text-crimson-soft" },
];

const icons: IconName[] = ["search", "play", "plus", "check", "bookmark", "user", "arrow", "close"];
const panel = "rounded-xl border border-white/10 bg-surface";

function ShowcaseSection({ number, title, description, children }: { number: string; title: string; description: string; children: ReactNode }) {
  return (
    <section className="border-t border-white/10 py-9">
      <div className="mb-6 flex items-start gap-4">
        <span className="pt-1 text-xs font-semibold tracking-widest text-crimson-soft">{number}</span>
        <div>
          <h2 className="text-xl font-bold">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-zinc-300">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

/** Interactive design library. All interactions are isolated previews. */
export function ComponentShowcase() {
  const openSignIn = useSignInDialog();
  const [active, setActive] = useState<string>("All anime");
  const [sampleQuery, setSampleQuery] = useState("");
  const [sampleSaved, setSampleSaved] = useState<number[]>([previewCatalog[1].id]);
  const [notice, setNotice] = useState("Interact with a component to preview its behavior.");
  const [notifications, setNotifications] = useState(true);
  const sampleShows = previewCatalog.slice(0, 3).filter((show) => show.title.toLowerCase().includes(sampleQuery.toLowerCase()));

  return (
    <>
      <ShowcaseSection number="01" title="Color palette" description="Cinematic surfaces, warm crimson accents, and clear, readable neutrals.">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {palette.map((color) => (
            <div key={color.name} className="overflow-hidden rounded-lg border border-white/15">
              <div className="h-24 border-b border-white/10" style={{ backgroundColor: color.hex }} />
              <div className="p-3">
                <p className="text-sm font-semibold">{color.name}</p>
                <p className="mt-1 font-mono text-xs text-zinc-300">{color.hex}</p>
              </div>
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection number="02" title="Typography" description="DM Sans. Expressive headlines, grounded body copy, and compact supporting details.">
        <div className={`divide-y divide-white/10 px-6 ${panel}`}>
          {typeScale.map((type) => (
            <div key={type.label} className="grid gap-3 py-6 md:grid-cols-[190px_1fr]">
              <p className="text-sm text-zinc-300">{type.label}</p>
              <p className={`min-w-0 ${type.style}`}>{type.text}</p>
            </div>
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection number="03" title="Buttons & actions" description="Primary, secondary, quiet, icon-only, and disabled states. Try the enabled controls.">
        <div className={`flex flex-wrap items-center gap-4 p-6 ${panel}`}>
          <button onClick={() => setNotice("Primary action selected. Your next adventure awaits.")} className={`${buttonStyles.primary} hover:bg-crimson-deep`}>
            <Icon name="play" className="h-4 w-4 fill-current" />
            Primary action
          </button>
          <button onClick={openSignIn} className="focus-ring min-h-12 rounded-md border border-white/30 px-5 text-sm font-semibold hover:bg-white/10">
            Preview sign-in dialog
          </button>
          <button onClick={() => setNotice("Quiet action selected. No navigation or data was changed.")} className={buttonStyles.quiet}>
            Quiet action
            <Icon name="arrow" className="h-4 w-4" />
          </button>
          <button
            aria-label="Preview bookmark action"
            onClick={() => setNotice("Bookmark icon selected. This is an isolated component preview.")}
            className="focus-ring flex h-12 w-12 items-center justify-center rounded-full border border-white/25 hover:bg-white/10"
          >
            <Icon name="bookmark" />
          </button>
          <button disabled className="min-h-12 cursor-not-allowed rounded-md border border-white/15 bg-white/5 px-5 text-sm text-zinc-300">
            Unavailable
          </button>
        </div>
        <p role="status" className="mt-4 min-h-6 text-sm text-zinc-300">
          {notice}
        </p>
      </ShowcaseSection>

      <ShowcaseSection number="04" title="Inputs & selection" description="Search, filter pills, and a toggle with visible interactive states. Search filters the example cards below.">
        <div className={`grid gap-6 p-6 md:grid-cols-2 ${panel}`}>
          <label className="block text-sm font-medium">
            Search field
            <span className="mt-3 flex items-center gap-3 rounded-md border border-white/25 bg-white/5 px-4 focus-within:ring-2 focus-within:ring-crimson-soft">
              <Icon name="search" />
              <input
                value={sampleQuery}
                onChange={(event) => setSampleQuery(event.target.value)}
                placeholder="Search example cards..."
                className="min-h-12 w-full min-w-0 bg-transparent text-sm outline-none"
              />
              {sampleQuery && (
                <button aria-label="Clear example search" onClick={() => setSampleQuery("")} className="focus-ring flex h-11 w-11 items-center justify-center">
                  <Icon name="close" />
                </button>
              )}
            </span>
          </label>
          <div>
            <p className="text-sm font-medium">Preference toggle</p>
            <button
              aria-pressed={notifications}
              onClick={() => setNotifications((value) => !value)}
              className="focus-ring mt-3 flex min-h-12 w-full items-center justify-between gap-4 rounded-md border border-white/25 px-4 text-left text-sm"
            >
              Release reminders
              <span className={`flex h-6 w-11 shrink-0 items-center rounded-full px-1 transition-colors ${notifications ? "bg-crimson" : "bg-zinc-600"}`}>
                <span className={`h-4 w-4 rounded-full bg-white transition-transform motion-reduce:transition-none ${notifications ? "translate-x-5" : ""}`} />
              </span>
            </button>
            <p className="mt-2 text-xs text-zinc-300">Preview only · Reminders are {notifications ? "on" : "off"}. No notifications are sent.</p>
          </div>
          <div className="md:col-span-2">
            <p className="mb-3 text-sm font-medium">Filter pills</p>
            <div className="flex flex-wrap gap-2">
              {genres.slice(0, 4).map((item) => (
                <button
                  key={item}
                  aria-pressed={active === item}
                  onClick={() => setActive(item)}
                  className={`focus-ring min-h-11 rounded-full px-5 text-sm font-medium ${active === item ? "bg-crimson" : "bg-pill text-zinc-300 hover:bg-pill-hover"}`}
                >
                  {item}
                </button>
              ))}
            </div>
            <p className="mt-3 text-xs text-zinc-300">Selected: {active} · Isolated selection preview.</p>
          </div>
        </div>
      </ShowcaseSection>

      <ShowcaseSection number="05" title="Badges & iconography" description="Compact status indicators and a consistent, rounded 24-pixel icon language.">
        <div className="grid gap-5 md:grid-cols-2">
          <div className={`flex flex-wrap items-center gap-3 p-6 ${panel}`}>
            <span className="rounded bg-crimson-deep px-2 py-1 text-xs font-bold tracking-wide">TRENDING</span>
            <span className="rounded bg-sage px-2 py-1 text-xs font-bold tracking-wide text-sage-ink">NEW SEASON</span>
            <span className="rounded border border-white/25 px-2 py-1 text-xs text-zinc-300">SUB | DUB</span>
            <span className="text-sm font-semibold">
              <span className="text-gold">★</span> 8.7
            </span>
          </div>
          <div className={`flex flex-wrap gap-3 p-6 ${panel}`}>
            {icons.map((icon) => (
              <div key={icon} role="img" aria-label={`${icon} icon`} title={icon} className="flex h-11 w-11 items-center justify-center rounded-md border border-white/10">
                <Icon name={icon} />
              </div>
            ))}
          </div>
        </div>
      </ShowcaseSection>

      <ShowcaseSection
        number="06"
        title="Anime cards"
        description="The same reusable cards used throughout Yoru. Open details or try saving a title; example saves are temporary and won’t change your watchlist."
      >
        {sampleShows.length ? (
          <div className="grid max-w-3xl grid-cols-2 gap-5 md:grid-cols-3">
            {sampleShows.map((show) => (
              <AnimeCard
                key={show.id}
                show={show}
                action={
                  <CardSaveButton
                    title={show.title}
                    saved={sampleSaved.includes(show.id)}
                    onToggle={() =>
                      setSampleSaved((previous) => (previous.includes(show.id) ? previous.filter((id) => id !== show.id) : [...previous, show.id]))
                    }
                  />
                }
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-white/20 p-10 text-center">
            <p className="text-sm text-zinc-300">No example cards match “{sampleQuery}”.</p>
            <button onClick={() => setSampleQuery("")} className="focus-ring mt-4 min-h-11 rounded-md border border-white/25 px-5 text-sm">
              Clear search
            </button>
          </div>
        )}
      </ShowcaseSection>
    </>
  );
}
