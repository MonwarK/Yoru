import { Suspense, type ReactNode } from "react";
import { CatalogSection, CatalogSkeleton, type CatalogVariant } from "./catalog-section";

/** Page frame shared by Discover, Series, Movies and Search. */
export function CatalogPage({
  variant,
  searchParams,
  before,
  after,
}: {
  variant: CatalogVariant;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  before?: ReactNode;
  after?: ReactNode;
}) {
  return (
    <>
      {before}
      <main
        id="catalog"
        className={`mx-auto max-w-[1512px] scroll-mt-6 px-5 pb-16 md:px-10 lg:px-14 ${before ? "" : "pt-12"}`}
      >
        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogSection variant={variant} searchParams={searchParams} />
        </Suspense>
        {after}
      </main>
    </>
  );
}
