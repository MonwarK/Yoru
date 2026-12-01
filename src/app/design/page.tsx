import type { Metadata } from "next";
import { ComponentShowcase } from "@/features/design-system/component-showcase";

export const metadata: Metadata = { title: "Design library" };

export default function DesignPage() {
  return (
    <main className="mx-auto max-w-6xl px-6 py-12 md:px-10 md:py-16">
      <div className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-4 text-xs font-bold tracking-[0.22em] text-crimson-soft">YORU / DESIGN LIBRARY</p>
          <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">The building blocks.</h1>
          <p className="mt-4 max-w-xl text-sm leading-7 text-zinc-300">
            A closer look at the elements behind our world. Foundations, reusable components, and the little details that make Yoru feel like Yoru.
          </p>
        </div>
        <span className="rounded-full border border-white/20 px-4 py-2 text-xs text-zinc-300">Dark theme · DM Sans · v1.0</span>
      </div>
      <ComponentShowcase />
    </main>
  );
}
