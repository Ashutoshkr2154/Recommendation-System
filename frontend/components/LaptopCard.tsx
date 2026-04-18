"use client";

import Link from "next/link";
import type { LaptopCard as LaptopCardType } from "@/types";
import LaptopImage from "./LaptopImage";
import { Star, Cpu, HardDrive, Monitor, Layers } from "lucide-react";

interface Props {
  laptop: LaptopCardType;
  compact?: boolean;
}

export default function LaptopCard({ laptop, compact = false }: Props) {
  const discount =
    laptop.original_price && laptop.original_price > laptop.price
      ? Math.round(
          ((laptop.original_price - laptop.price) / laptop.original_price) * 100
        )
      : null;

  return (
    <Link href={`/laptops/${laptop.id}`}>
      <div className="group flex h-full flex-col rounded-xl border border-[var(--border)] bg-[var(--bg-card)] transition-all hover:border-[var(--accent)] hover:shadow-lg hover:shadow-[var(--accent-soft)] animate-fade-in-up cursor-pointer">
        {/* Image */}
        <div className={`relative w-full overflow-hidden rounded-t-xl bg-[var(--bg-tertiary)] ${compact ? "h-36" : "h-48"}`}>
          <LaptopImage
            src={laptop.image_url}
            alt={`${laptop.brand} ${laptop.model_name}`}
            className="h-full w-full p-4"
          />
          {discount && (
            <span className="absolute left-2 top-2 rounded-md bg-red-500 px-2 py-0.5 text-xs font-bold text-white shadow">
              -{discount}%
            </span>
          )}
          <span className="absolute right-2 top-2 rounded-full bg-black/60 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-sm">
            {laptop.category}
          </span>
        </div>

        {/* Body */}
        <div className="flex flex-1 flex-col p-4">
          <p className="text-[10px] font-semibold uppercase tracking-widest text-[var(--accent)]">
            {laptop.brand}
          </p>
          <h3 className="mt-0.5 text-sm font-semibold leading-tight text-[var(--text-primary)] group-hover:text-[var(--accent-hover)] transition-colors">
            {laptop.model_name}
          </h3>

          {/* Rating */}
          <div className="mt-2 flex items-center gap-1">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-3 w-3 ${
                    star <= Math.round(laptop.rating)
                      ? "fill-[var(--warning)] text-[var(--warning)]"
                      : "text-[var(--border)]"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs font-medium text-[var(--text-primary)]">
              {laptop.rating}
            </span>
            <span className="text-[10px] text-[var(--text-muted)]">
              ({laptop.review_count.toLocaleString()})
            </span>
          </div>

          {/* Specs */}
          {!compact && (
            <div className="mt-3 space-y-1.5 text-xs text-[var(--text-secondary)]">
              <div className="flex items-center gap-1.5">
                <Cpu className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                <span className="truncate">{laptop.processor}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <HardDrive className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                <span>{laptop.ram_gb}GB RAM · {laptop.storage_gb}GB {laptop.storage_type}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Monitor className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                <span>{laptop.display_size}&quot; display</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Layers className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                <span className="truncate">{laptop.gpu}</span>
              </div>
            </div>
          )}

          {/* Tags */}
          {!compact && laptop.use_case_tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {laptop.use_case_tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[var(--bg-tertiary)] px-2 py-0.5 text-[10px] text-[var(--text-muted)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          {/* Price — pushed to bottom */}
          <div className="mt-auto pt-3 border-t border-[var(--border)]/50">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[var(--price)]">
                ${laptop.price.toLocaleString()}
              </span>
              {laptop.original_price && laptop.original_price > laptop.price && (
                <span className="text-xs text-[var(--text-muted)] line-through">
                  ${laptop.original_price.toLocaleString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  );
}
