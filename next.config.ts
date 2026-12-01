import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
    serverActions: {
      // Profile pictures are resized in the browser to 512px first; this
      // leaves room for the 1.5 MB bucket limit plus multipart overhead.
      bodySizeLimit: "2mb",
    },
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // AniList artwork (covers, banners, characters) and the MyAnimeList
    // posters used by the offline preview catalog.
    remotePatterns: [
      new URL("https://s4.anilist.co/file/anilistcdn/**"),
      new URL("https://cdn.myanimelist.net/images/anime/**"),
      // Profile pictures in this project's public Supabase `avatars` bucket.
      ...(process.env.NEXT_PUBLIC_SUPABASE_URL
        ? [new URL(`${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/+$/, "")}/storage/v1/object/public/avatars/**`)]
        : []),
    ],
  },
  async redirects() {
    // The player starts at episode 1 when no episode is given.
    return [{ source: "/watch/:id(\\d+)", destination: "/watch/:id/1", permanent: false }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
