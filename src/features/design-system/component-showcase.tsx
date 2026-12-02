"use client";

import { useState } from "react";
import { AnimeCard, CardSaveButton } from "@/components/anime/anime-card";
import { Badge, Rating } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { FilterPill } from "@/components/ui/filter-pill";
import { Icon, type IconName } from "@/components/ui/icon";
import { IconButton } from "@/components/ui/icon-button";
import { Panel } from "@/components/ui/panel";
import { SearchField } from "@/components/ui/search-field";
import { Switch } from "@/components/ui/switch";
import { genres } from "@/config/site";
import { useSignInDialog } from "@/features/authentication/sign-in/sign-in-dialog";
import { previewCatalog } from "@/lib/anilist/preview-catalog";
import { ColorSwatch, ShowcaseSection, TypeSample } from "./showcase-parts";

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

/**
 * Interactive design library. Every element here is the shared component the
 * app uses (`@/components/ui/*`, `@/components/anime/*`); interactions are
 * isolated previews.
 */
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
            <ColorSwatch key={color.name} name={color.name} hex={color.hex} />
          ))}
        </div>
      </ShowcaseSection>

      <ShowcaseSection number="02" title="Typography" description="DM Sans. Expressive headlines, grounded body copy, and compact supporting details.">
        <Panel className="divide-y divide-white/10 px-6">
          {typeScale.map((type) => (
            <TypeSample key={type.label} label={type.label} text={type.text} className={type.style} />
          ))}
        </Panel>
      </ShowcaseSection>

      <ShowcaseSection number="03" title="Buttons & actions" description="Primary, secondary, quiet, icon-only, and disabled states. Try the enabled controls.">
        <Panel className="flex flex-wrap items-center gap-4 p-6">
          <Button variant="primary" size="lg" onClick={() => setNotice("Primary action selected. Your next adventure awaits.")}>
            <Icon name="play" className="h-4 w-4 fill-current" />
            Primary action
          </Button>
          <Button variant="secondary" size="lg" onClick={openSignIn}>
            Preview sign-in dialog
          </Button>
          <Button variant="accent" size="lg" onClick={() => setNotice("Accent action selected. Used for strong actions beside others.")}>
            <Icon name="plus" className="h-4 w-4" />
            Accent action
          </Button>
          <Button variant="quiet" size="lg" onClick={() => setNotice("Quiet action selected. No navigation or data was changed.")}>
            Quiet action
            <Icon name="arrow" className="h-4 w-4" />
          </Button>
          <IconButton
            icon="bookmark"
            label="Preview bookmark action"
            size="lg"
            onClick={() => setNotice("Bookmark icon selected. This is an isolated component preview.")}
          />
          <Button size="lg" disabled>
            Unavailable
          </Button>
        </Panel>
        <p role="status" className="mt-4 min-h-6 text-sm text-zinc-300">
          {notice}
        </p>
      </ShowcaseSection>

      <ShowcaseSection number="04" title="Inputs & selection" description="Search, filter pills, and a toggle with visible interactive states. Search filters the example cards below.">
        <Panel className="grid gap-6 p-6 md:grid-cols-2">
          <SearchField
            label="Search field"
            value={sampleQuery}
            onValueChange={setSampleQuery}
            onClear={() => setSampleQuery("")}
            clearLabel="Clear example search"
            placeholder="Search example cards..."
          />
          <div>
            <p className="mb-3 text-sm font-medium">Preference toggle</p>
            <Switch checked={notifications} onCheckedChange={setNotifications}>
              Release reminders
            </Switch>
            <p className="mt-2 text-xs text-zinc-300">Preview only · Reminders are {notifications ? "on" : "off"}. No notifications are sent.</p>
          </div>
          <div className="md:col-span-2">
            <p className="mb-3 text-sm font-medium">Filter pills</p>
            <div className="flex flex-wrap gap-2">
              {genres.slice(0, 4).map((item) => (
                <FilterPill key={item} active={active === item} onClick={() => setActive(item)}>
                  {item}
                </FilterPill>
              ))}
            </div>
            <p className="mt-3 text-xs text-zinc-300">Selected: {active} · Isolated selection preview.</p>
          </div>
        </Panel>
      </ShowcaseSection>

      <ShowcaseSection number="05" title="Badges & iconography" description="Compact status indicators and a consistent, rounded 24-pixel icon language.">
        <div className="grid gap-5 md:grid-cols-2">
          <Panel className="flex flex-wrap items-center gap-3 p-6">
            <Badge variant="accent">TRENDING</Badge>
            <Badge variant="fresh">NEW SEASON</Badge>
            <Badge>SUB | DUB</Badge>
            <Rating value="8.7" />
          </Panel>
          <Panel className="flex flex-wrap gap-3 p-6">
            {icons.map((icon) => (
              <div key={icon} role="img" aria-label={`${icon} icon`} title={icon} className="flex h-11 w-11 items-center justify-center rounded-md border border-white/10">
                <Icon name={icon} />
              </div>
            ))}
          </Panel>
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
          <EmptyState title={`No example cards match “${sampleQuery}”.`} action={<Button onClick={() => setSampleQuery("")}>Clear search</Button>} />
        )}
      </ShowcaseSection>

      <ShowcaseSection number="07" title="Empty states" description="What a list shows when there’s nothing in it: a short title, a reason, and a next step.">
        <EmptyState
          title="A quiet moment in your world."
          description="Add friends to see what they’re watching."
          action={<ButtonLink href="/friends">Find friends</ButtonLink>}
        />
      </ShowcaseSection>
    </>
  );
}
