"use client";

import type { ComparisonData } from "@/types";
import { Star } from "lucide-react";

interface Props {
  data: ComparisonData;
}

const SPEC_ROWS: { label: string; render: (l: ComparisonData["laptops"][0]) => string }[] = [
  { label: "Price", render: (l) => `$${l.price.toLocaleString()}` },
  { label: "Rating", render: (l) => `${l.rating}/5 (${l.review_count} reviews)` },
  { label: "Processor", render: (l) => l.processor },
  { label: "RAM", render: (l) => `${l.ram_gb} GB` },
  { label: "Storage", render: (l) => `${l.storage_gb} GB ${l.storage_type}` },
  { label: "GPU", render: (l) => l.gpu },
  { label: "Display", render: (l) => `${l.display_size}"` },
  { label: "Category", render: (l) => l.category },
];

export default function ComparisonTable({ data }: Props) {
  const laptops = data.laptops;

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--bg-card)] animate-fade-in-up">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-[var(--border)]">
            <th className="p-3 text-left text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Spec
            </th>
            {laptops.map((laptop) => (
              <th
                key={laptop.id}
                className="p-3 text-left text-xs font-semibold text-[var(--accent)]"
              >
                <div>{laptop.brand}</div>
                <div className="text-[var(--text-primary)] font-medium mt-0.5">
                  {laptop.model_name}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {SPEC_ROWS.map((row, idx) => (
            <tr
              key={row.label}
              className={
                idx % 2 === 0
                  ? "bg-[var(--bg-secondary)]"
                  : "bg-[var(--bg-card)]"
              }
            >
              <td className="p-3 text-xs font-medium text-[var(--text-muted)] whitespace-nowrap">
                {row.label}
              </td>
              {laptops.map((laptop) => (
                <td
                  key={laptop.id}
                  className="p-3 text-xs text-[var(--text-secondary)]"
                >
                  {row.label === "Price" ? (
                    <span className="font-semibold text-[var(--price)]">
                      {row.render(laptop)}
                    </span>
                  ) : row.label === "Rating" ? (
                    <span className="flex items-center gap-1">
                      <Star className="h-3 w-3 fill-[var(--warning)] text-[var(--warning)]" />
                      {row.render(laptop)}
                    </span>
                  ) : (
                    row.render(laptop)
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
