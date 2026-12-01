import type { Metadata } from "next";
import { CatalogPage } from "@/features/catalog/catalog-page";

export const metadata: Metadata = { title: "Movies" };

export default function MoviesPage({ searchParams }: PageProps<"/movies">) {
  return <CatalogPage variant="movies" searchParams={searchParams} />;
}
