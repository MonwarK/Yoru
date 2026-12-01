import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    // AniList artwork (covers, banners, characters) and the MyAnimeList
    // posters used by the offline preview catalog.
    remotePatterns: [
      new URL("https://s4.anilist.co/file/anilistcdn/**"),
      new URL("https://cdn.myanimelist.net/images/anime/**"),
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
