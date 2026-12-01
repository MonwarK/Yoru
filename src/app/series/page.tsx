import type { Metadata } from "next";
import { CatalogPage } from "@/features/catalog/catalog-page";

export const metadata: Metadata = { title: "Series" };

export default function SeriesPage({ searchParams }: PageProps<"/series">) {
  return <CatalogPage variant="series" searchParams={searchParams} />;
}
