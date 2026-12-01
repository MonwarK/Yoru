import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto min-h-[60vh] max-w-5xl px-6 py-20">
      <p className="mb-3 text-xs font-bold tracking-[0.22em] text-crimson-soft">404</p>
      <h1 className="text-3xl font-bold">This world doesn’t exist (yet).</h1>
      <p className="mt-4 text-sm text-zinc-300">The page or title you’re looking for couldn’t be found.</p>
      <Link
        href="/"
        className="focus-ring mt-6 inline-flex min-h-11 items-center rounded-md bg-crimson px-5 text-sm font-semibold hover:bg-red-500"
      >
        Back to Discover
      </Link>
    </main>
  );
}
