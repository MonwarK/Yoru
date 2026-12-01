import type { Metadata } from "next";
import { CatalogPage } from "@/features/catalog/catalog-page";

export const metadata: Metadata = { title: "Search" };

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  return <CatalogPage variant="search" searchParams={searchParams} />;
}
