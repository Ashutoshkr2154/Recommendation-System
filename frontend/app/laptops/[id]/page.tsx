"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import type { LaptopDetail, LaptopReview } from "@/types";
import { fetchLaptopDetail, fetchLaptopReviews } from "@/lib/api";
import LaptopImage from "@/components/LaptopImage";
import {
  Star,
  ArrowLeft,
  Check,
  XCircle,
  Battery,
  Weight,
  Monitor,
  Cpu,
  HardDrive,
  Layers,
  Usb,
  ThumbsUp,
  ShieldCheck,
  Loader2,
  MessageSquare,
} from "lucide-react";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`h-4 w-4 ${
            s <= Math.round(rating)
              ? "fill-[var(--warning)] text-[var(--warning)]"
              : "text-[var(--border)]"
          }`}
        />
      ))}
    </div>
  );
}

export default function LaptopDetailPage() {
  const params = useParams();
  const id = params.id as string;

  const [laptop, setLaptop] = useState<LaptopDetail | null>(null);
  const [reviews, setReviews] = useState<LaptopReview[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"specs" | "reviews">("specs");

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([fetchLaptopDetail(id), fetchLaptopReviews(id)])
      .then(([d, r]) => {
        setLaptop(d);
        setReviews(r);
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="flex min-h-[calc(100vh-56px)] items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[var(--accent)]" />
      </div>
    );
  }

  if (!laptop) {
    return (
      <div className="flex min-h-[calc(100vh-56px)] flex-col items-center justify-center gap-4">
        <p className="text-lg text-[var(--text-secondary)]">Laptop not found</p>
        <Link
          href="/laptops"
          className="flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white"
        >
          <ArrowLeft className="h-4 w-4" /> Back to catalog
        </Link>
      </div>
    );
  }

  const discount =
    laptop.original_price && laptop.original_price > laptop.price
      ? Math.round(
          ((laptop.original_price - laptop.price) / laptop.original_price) * 100
        )
      : null;

  const specs = [
    { icon: Cpu, label: "Processor", value: laptop.processor },
    { icon: HardDrive, label: "RAM", value: `${laptop.ram_gb}GB ${laptop.ram_type}` },
    { icon: HardDrive, label: "Storage", value: `${laptop.storage_gb}GB ${laptop.storage_type}` },
    { icon: Monitor, label: "Display", value: `${laptop.display_size}" ${laptop.display_resolution} ${laptop.display_type} ${laptop.refresh_rate}Hz` },
    { icon: Layers, label: "Graphics", value: `${laptop.gpu}${laptop.gpu_vram_gb ? ` (${laptop.gpu_vram_gb}GB)` : ""}` },
    { icon: Weight, label: "Weight", value: `${laptop.weight_kg} kg` },
    { icon: Battery, label: "Battery", value: laptop.battery_life_hours ? `${laptop.battery_life_hours} hours (${laptop.battery_whr}Wh)` : "N/A" },
    { icon: Monitor, label: "OS", value: laptop.operating_system },
  ];

  return (
    <div className="min-h-[calc(100vh-56px)]">
      {/* Breadcrumb */}
      <div className="border-b border-[var(--border)] bg-[var(--bg-secondary)]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-3 text-xs text-[var(--text-muted)] sm:px-6">
          <Link href="/laptops" className="hover:text-[var(--accent)] transition-colors">
            Laptops
          </Link>
          <span>/</span>
          <span className="hover:text-[var(--accent)] transition-colors">
            {laptop.category}
          </span>
          <span>/</span>
          <span className="text-[var(--text-secondary)]">
            {laptop.brand} {laptop.model_name}
          </span>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* Hero Section */}
        <div className="grid gap-8 lg:grid-cols-2">
          {/* Image */}
          <div className="flex items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-8">
            <LaptopImage
              src={laptop.image_url}
              alt={`${laptop.brand} ${laptop.model_name}`}
              className="max-h-[400px] w-full"
            />
          </div>

          {/* Info */}
          <div className="flex flex-col">
            <span className="text-xs font-semibold uppercase tracking-widest text-[var(--accent)]">
              {laptop.brand}
            </span>
            <h1 className="mt-1 text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
              {laptop.model_name}
            </h1>

            {/* Rating */}
            <div className="mt-3 flex items-center gap-2">
              <StarRating rating={laptop.rating} />
              <span className="text-sm font-semibold text-[var(--text-primary)]">
                {laptop.rating}
              </span>
              <span className="text-sm text-[var(--text-muted)]">
                ({laptop.review_count.toLocaleString()} reviews)
              </span>
              <span className="rounded-full bg-[var(--accent-soft)] px-2 py-0.5 text-xs font-medium text-[var(--accent)]">
                {laptop.category}
              </span>
            </div>

            {/* Price Block */}
            <div className="mt-5 rounded-xl border border-[var(--border)] bg-[var(--bg-secondary)] p-4">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-[var(--price)]">
                  ${laptop.price.toLocaleString()}
                </span>
                {laptop.original_price && laptop.original_price > laptop.price && (
                  <>
                    <span className="text-lg text-[var(--text-muted)] line-through">
                      ${laptop.original_price.toLocaleString()}
                    </span>
                    {discount && (
                      <span className="rounded-md bg-red-500 px-2 py-0.5 text-sm font-bold text-white">
                        Save {discount}%
                      </span>
                    )}
                  </>
                )}
              </div>
              <div className="mt-2 flex items-center gap-2">
                {laptop.in_stock ? (
                  <span className="flex items-center gap-1 text-sm font-medium text-[var(--success)]">
                    <Check className="h-4 w-4" /> In Stock
                  </span>
                ) : (
                  <span className="flex items-center gap-1 text-sm font-medium text-red-400">
                    <XCircle className="h-4 w-4" /> Out of Stock
                  </span>
                )}
                <span className="text-xs text-[var(--text-muted)]">
                  · {laptop.color} · {laptop.year}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="mt-5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {laptop.description}
            </p>

            {/* Key Features */}
            {laptop.key_features.length > 0 && (
              <div className="mt-5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Key Features
                </h3>
                <ul className="mt-2 space-y-1.5">
                  {laptop.key_features.map((feature) => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm text-[var(--text-secondary)]"
                    >
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--success)]" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Tags */}
            {laptop.use_case_tags.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {laptop.use_case_tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-[var(--border)] px-3 py-1 text-xs text-[var(--text-secondary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Ask AI CTA */}
            <Link
              href={`/?ask=${encodeURIComponent(`Tell me about the ${laptop.brand} ${laptop.model_name}`)}`}
              className="mt-6 flex w-fit items-center gap-2 rounded-xl bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
            >
              <MessageSquare className="h-4 w-4" />
              Ask AI about this laptop
            </Link>
          </div>
        </div>

        {/* Tabs: Specs / Reviews */}
        <div className="mt-12">
          <div className="flex gap-1 border-b border-[var(--border)]">
            <button
              onClick={() => setActiveTab("specs")}
              className={`px-5 py-3 text-sm font-medium transition-colors ${
                activeTab === "specs"
                  ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              }`}
            >
              Full Specifications
            </button>
            <button
              onClick={() => setActiveTab("reviews")}
              className={`px-5 py-3 text-sm font-medium transition-colors ${
                activeTab === "reviews"
                  ? "border-b-2 border-[var(--accent)] text-[var(--accent)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-secondary)]"
              }`}
            >
              Customer Reviews ({reviews.length})
            </button>
          </div>

          {/* Specs Tab */}
          {activeTab === "specs" && (
            <div className="mt-6 grid gap-6 lg:grid-cols-2 animate-fade-in-up">
              {/* Specs Table */}
              <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
                <h3 className="border-b border-[var(--border)] bg-[var(--bg-secondary)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]">
                  Hardware Specifications
                </h3>
                <div className="divide-y divide-[var(--border)]/50">
                  {specs.map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-center px-5 py-3">
                      <div className="flex w-36 items-center gap-2 text-xs font-medium text-[var(--text-muted)]">
                        <Icon className="h-3.5 w-3.5" />
                        {label}
                      </div>
                      <div className="text-sm text-[var(--text-secondary)]">
                        {value}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Ports */}
              {laptop.ports.length > 0 && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] overflow-hidden">
                  <h3 className="border-b border-[var(--border)] bg-[var(--bg-secondary)] px-5 py-3 text-sm font-semibold text-[var(--text-primary)]">
                    <Usb className="mr-2 inline h-4 w-4" />
                    Ports &amp; Connectivity
                  </h3>
                  <div className="p-5">
                    <div className="flex flex-wrap gap-2">
                      {laptop.ports.map((port) => (
                        <span
                          key={port}
                          className="rounded-lg bg-[var(--bg-secondary)] px-3 py-1.5 text-sm text-[var(--text-secondary)]"
                        >
                          {port}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === "reviews" && (
            <div className="mt-6 space-y-4 animate-fade-in-up">
              {reviews.length === 0 ? (
                <p className="py-12 text-center text-sm text-[var(--text-muted)]">
                  No reviews yet
                </p>
              ) : (
                reviews.map((review) => (
                  <div
                    key={review.id}
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-5"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <StarRating rating={review.rating} />
                          <h4 className="text-sm font-semibold text-[var(--text-primary)]">
                            {review.title}
                          </h4>
                        </div>
                        <div className="mt-1 flex items-center gap-2 text-xs text-[var(--text-muted)]">
                          <span>{review.reviewer_name}</span>
                          {review.verified_purchase && (
                            <span className="flex items-center gap-0.5 text-[var(--success)]">
                              <ShieldCheck className="h-3 w-3" /> Verified
                            </span>
                          )}
                        </div>
                      </div>
                      {review.helpful_votes > 0 && (
                        <span className="flex items-center gap-1 text-xs text-[var(--text-muted)]">
                          <ThumbsUp className="h-3 w-3" />
                          {review.helpful_votes}
                        </span>
                      )}
                    </div>

                    <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {review.content}
                    </p>

                    {(review.pros || review.cons) && (
                      <div className="mt-3 grid gap-3 sm:grid-cols-2">
                        {review.pros && (
                          <div className="rounded-lg bg-[var(--success)]/5 p-3">
                            <p className="text-xs font-semibold text-[var(--success)]">Pros</p>
                            <p className="mt-1 text-xs text-[var(--text-secondary)]">
                              {review.pros}
                            </p>
                          </div>
                        )}
                        {review.cons && (
                          <div className="rounded-lg bg-red-500/5 p-3">
                            <p className="text-xs font-semibold text-red-400">Cons</p>
                            <p className="mt-1 text-xs text-[var(--text-secondary)]">
                              {review.cons}
                            </p>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
