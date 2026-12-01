import { notFound } from "next/navigation";
import { getAnimeDetail } from "@/lib/anilist/service";

/** Parse a route id and load the title, rendering the 404 page when it doesn't exist. */
export async function loadAnimeOr404(rawId: string) {
  const id = Number(rawId);
  if (!Number.isInteger(id) || id <= 0) notFound();
  const anime = await getAnimeDetail(id);
  if (!anime) notFound();
  return anime;
}
