import { CatalogPage } from "@/features/catalog/catalog-page";
import { HomeCta } from "@/features/catalog/home-cta";
import { HomeHero } from "@/features/catalog/home-hero";

export default function DiscoverPage({ searchParams }: PageProps<"/">) {
  return <CatalogPage variant="discover" searchParams={searchParams} before={<HomeHero />} after={<HomeCta />} />;
}
