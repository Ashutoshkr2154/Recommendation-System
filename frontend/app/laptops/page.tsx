"use client";

import { useEffect, useState, useCallback } from "react";
import type { LaptopCard as LaptopCardType } from "@/types";
import { fetchLaptops, fetchBrands, fetchCategories } from "@/lib/api";
import LaptopCard from "@/components/LaptopCard";
import {
  SlidersHorizontal,
  X,
  ChevronLeft,
  ChevronRight,
  Loader2,
} from "lucide-react";

const PRICE_RANGES = [
  { label: "All Prices", min: undefined, max: undefined },
  { label: "Under $500", min: undefined, max: 500 },
  { label: "$500 – $1000", min: 500, max: 1000 },
  { label: "$1000 – $1500", min: 1000, max: 1500 },
  { label: "$1500 – $2500", min: 1500, max: 2500 },
  { label: "$2500+", min: 2500, max: undefined },
];

export default function LaptopsPage() {
  const [laptops, setLaptops] = useState<LaptopCardType[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [brands, setBrands] = useState<string[]>([]);
  const [categories, setCategories] = useState<string[]>([]);

  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedPriceIdx, setSelectedPriceIdx] = useState(0);
  const [showFilters, setShowFilters] = useState(false);

  const PAGE_SIZE = 12;

  useEffect(() => {
    Promise.all([fetchBrands(), fetchCategories()]).then(([b, c]) => {
      setBrands(b);
      setCategories(c);
    });
  }, []);

  const loadLaptops = useCallback(async () => {
    setLoading(true);
    try {
      const priceRange = PRICE_RANGES[selectedPriceIdx];
      const data = await fetchLaptops({
        page,
        page_size: PAGE_SIZE,
        brand: selectedBrand || undefined,
        category: selectedCategory || undefined,
        min_price: priceRange.min,
        max_price: priceRange.max,
      });
      setLaptops(data.items);
      setTotal(data.total);
    } finally {
      setLoading(false);
    }
  }, [page, selectedBrand, selectedCategory, selectedPriceIdx]);

  useEffect(() => {
    loadLaptops();
  }, [loadLaptops]);

  const totalPages = Math.ceil(total / PAGE_SIZE);

  const clearFilters = () => {
    setSelectedBrand("");
    setSelectedCategory("");
    setSelectedPriceIdx(0);
    setPage(1);
  };

  const hasFilters = selectedBrand || selectedCategory || selectedPriceIdx > 0;

  return (
    <div className="min-h-[calc(100vh-56px)]">
      {/* Hero / Title Bar */}
      <div className="border-b border-[var(--border)] bg-[var(--bg-secondary)]">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            Browse Laptops
          </h1>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">
            {total} laptops from top brands — find your perfect match
          </p>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        {/* Filter Bar */}
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)] sm:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" />
            Filters
          </button>

          {/* Desktop filter pills */}
          <div className="hidden flex-wrap items-center gap-2 sm:flex">
            <select
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-secondary)] outline-none focus:border-[var(--accent)]"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>

            <select
              value={selectedBrand}
              onChange={(e) => { setSelectedBrand(e.target.value); setPage(1); }}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-secondary)] outline-none focus:border-[var(--accent)]"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>

            <select
              value={selectedPriceIdx}
              onChange={(e) => { setSelectedPriceIdx(Number(e.target.value)); setPage(1); }}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-secondary)] outline-none focus:border-[var(--accent)]"
            >
              {PRICE_RANGES.map((r, i) => (
                <option key={i} value={i}>{r.label}</option>
              ))}
            </select>
          </div>

          {hasFilters && (
            <button
              onClick={clearFilters}
              className="flex items-center gap-1 rounded-lg bg-[var(--accent-soft)] px-3 py-2 text-xs font-medium text-[var(--accent)] transition-colors hover:bg-[var(--accent)]/20"
            >
              <X className="h-3 w-3" />
              Clear filters
            </button>
          )}

          <span className="ml-auto text-xs text-[var(--text-muted)]">
            {total} result{total !== 1 ? "s" : ""}
          </span>
        </div>

        {/* Mobile filters */}
        {showFilters && (
          <div className="mb-6 flex flex-col gap-3 rounded-xl border border-[var(--border)] bg-[var(--bg-card)] p-4 sm:hidden animate-fade-in-up">
            <select
              value={selectedCategory}
              onChange={(e) => { setSelectedCategory(e.target.value); setPage(1); }}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-secondary)] outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
            <select
              value={selectedBrand}
              onChange={(e) => { setSelectedBrand(e.target.value); setPage(1); }}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-secondary)] outline-none"
            >
              <option value="">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
            <select
              value={selectedPriceIdx}
              onChange={(e) => { setSelectedPriceIdx(Number(e.target.value)); setPage(1); }}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg-secondary)] px-3 py-2 text-sm text-[var(--text-secondary)] outline-none"
            >
              {PRICE_RANGES.map((r, i) => (
                <option key={i} value={i}>{r.label}</option>
              ))}
            </select>
          </div>
        )}

        {/* Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="h-8 w-8 animate-spin text-[var(--accent)]" />
          </div>
        ) : laptops.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <p className="text-lg font-medium text-[var(--text-secondary)]">
              No laptops found
            </p>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              Try adjusting your filters
            </p>
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {laptops.map((laptop) => (
              <LaptopCard key={laptop.id} laptop={laptop} />
            ))}
          </div>
        )}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="h-4 w-4" />
              Prev
            </button>
            <span className="px-3 text-sm text-[var(--text-secondary)]">
              Page {page} of {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--accent)] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
