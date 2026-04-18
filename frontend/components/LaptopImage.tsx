"use client";

import { useState } from "react";
import { Laptop } from "lucide-react";

interface Props {
  src: string | null | undefined;
  alt: string;
  className?: string;
}

export default function LaptopImage({ src, alt, className = "" }: Props) {
  const [hasError, setHasError] = useState(false);

  if (!src || hasError) {
    return (
      <div
        className={`flex items-center justify-center bg-[var(--bg-tertiary)] ${className}`}
      >
        <Laptop className="h-12 w-12 text-[var(--text-muted)] opacity-40" />
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      className={`object-contain ${className}`}
      onError={() => setHasError(true)}
      loading="lazy"
    />
  );
}
