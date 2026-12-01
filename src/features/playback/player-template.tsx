"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";

/**
 * Layout-only player from the design. No video source is connected;
 * replace with Video.js / Shaka once an authorised source exists.
 */
export function PlayerTemplate() {
  const [notice, setNotice] = useState("");
  return (
    <>
      <div className="relative flex aspect-video flex-col items-center justify-center overflow-hidden rounded-xl border border-white/15 bg-[#08090d] px-5 text-center">
        <span className="absolute left-4 top-4 rounded border border-white/20 bg-surface px-3 py-1 text-xs font-semibold tracking-widest text-zinc-300">
          PLAYER TEMPLATE
        </span>
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full border border-crimson/50 bg-crimson/10 text-crimson-soft">
          <Icon name="play" className="h-7 w-7" />
        </div>
        <h2 className="text-lg font-semibold md:text-2xl">The stage is set.</h2>
        <p className="mt-3 max-w-sm text-sm leading-6 text-zinc-300">
          No video source connected. This is a layout preview only; nothing will play.
        </p>
        <div className="absolute inset-x-4 bottom-3 flex items-center gap-3 border-t border-white/20 pt-2 text-xs text-zinc-300">
          <button
            aria-label="Player information"
            onClick={() => setNotice("Playback is intentionally disabled. Connect a licensed video source to enable this player.")}
            className="focus-ring flex h-11 w-11 items-center justify-center rounded"
          >
            <Icon name="play" />
          </button>
          <span>00:00 / --:--</span>
          <span className="h-1 flex-1 rounded bg-white/15" />
          <Icon name="volume" className="hidden h-5 w-5 sm:block" />
          <span className="hidden sm:block">PREVIEW</span>
        </div>
      </div>
      <p role="status" className="mt-3 text-sm text-zinc-300">
        {notice || "No playback, buffering, or progress tracking is enabled."}
      </p>
    </>
  );
}
