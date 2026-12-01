"use client";

import Image, { type ImageProps } from "next/image";
import { useState, type ReactNode } from "react";

/** `next/image` that swaps to `fallback` if the source fails to load. */
export function FallbackImage({ fallback, ...props }: ImageProps & { fallback: ReactNode }) {
  const [failedSrc, setFailedSrc] = useState<ImageProps["src"] | null>(null);
  if (failedSrc === props.src) return fallback;
  return <Image {...props} alt={props.alt} onError={() => setFailedSrc(props.src)} />;
}
