export function DetailSkeleton({ label = "Loading title information from AniList…" }: { label?: string }) {
  const pulse = "animate-pulse rounded bg-zinc-800 motion-reduce:animate-none";
  return (
    <main aria-busy="true" className="mx-auto max-w-[1400px] px-5 pb-16 pt-6 md:px-10">
      <p role="status" className="mb-5 flex min-h-11 items-center text-sm text-zinc-300">
        {label}
      </p>
      <div className="flex flex-col gap-7 rounded-2xl border border-white/10 bg-elevated p-6 sm:flex-row md:p-10">
        <div className={`aspect-[0.7] w-36 shrink-0 md:w-48 ${pulse}`} />
        <div className="flex flex-1 flex-col justify-center gap-4">
          <div className={`h-3 w-40 ${pulse}`} />
          <div className={`h-10 w-3/4 ${pulse}`} />
          <div className={`h-4 w-1/2 ${pulse}`} />
        </div>
      </div>
    </main>
  );
}
