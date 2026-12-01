"use client";

import { useState, type ReactNode } from "react";

const TABS = ["Overview", "Episodes", "Characters"] as const;
type Tab = (typeof TABS)[number];

/** Accessible tabs. Panels are server-rendered and passed in as props. */
export function TitleTabs({ panels }: { panels: Record<Tab, ReactNode> }) {
  const [tab, setTab] = useState<Tab>("Overview");

  const moveFocus = (index: number) => {
    const next = TABS[(index + TABS.length) % TABS.length];
    setTab(next);
    document.getElementById(`title-tab-${next}`)?.focus();
  };

  return (
    <div className="min-w-0">
      <div role="tablist" aria-label="Title information" className="mb-7 flex gap-5 border-b border-white/10">
        {TABS.map((item, index) => (
          <button
            key={item}
            id={`title-tab-${item}`}
            role="tab"
            aria-selected={tab === item}
            aria-controls="title-panel"
            tabIndex={tab === item ? 0 : -1}
            onClick={() => setTab(item)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight") moveFocus(index + 1);
              if (event.key === "ArrowLeft") moveFocus(index - 1);
            }}
            className={`focus-ring min-h-12 border-b-2 px-1 text-sm font-semibold ${
              tab === item ? "border-crimson text-white" : "border-transparent text-zinc-300"
            }`}
          >
            {item}
          </button>
        ))}
      </div>
      <div id="title-panel" role="tabpanel" aria-labelledby={`title-tab-${tab}`} tabIndex={0}>
        {panels[tab]}
      </div>
    </div>
  );
}
