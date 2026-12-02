import type { ReactNode } from "react";

/** Numbered section of the design library. */
export function ShowcaseSection({ number, title, description, children }: { number: string; title: string; description: string; children: ReactNode }) {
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

/** A palette colour with its name and hex value. */
export function ColorSwatch({ name, hex }: { name: string; hex: string }) {
  return (
    <div className="overflow-hidden rounded-lg border border-white/15">
      <div className="h-24 border-b border-white/10" style={{ backgroundColor: hex }} />
      <div className="p-3">
        <p className="text-sm font-semibold">{name}</p>
        <p className="mt-1 font-mono text-xs text-zinc-300">{hex}</p>
      </div>
    </div>
  );
}

/** One row of the type scale: its name beside a sample. */
export function TypeSample({ label, text, className }: { label: string; text: string; className: string }) {
  return (
    <div className="grid gap-3 py-6 md:grid-cols-[190px_1fr]">
      <p className="text-sm text-zinc-300">{label}</p>
      <p className={`min-w-0 ${className}`}>{text}</p>
    </div>
  );
}
