"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Category } from "@/lib/types";
import {
  KUMA_CATEGORY_SLUG,
  KUMA_SIZES,
  MUSAR_CATEGORY_SLUG,
  MUSAR_TYPES,
} from "@/lib/constants";
import { CheckIcon, SearchIcon } from "./icons";

export default function ProductFilters({
  categories,
  musarTypes = MUSAR_TYPES,
}: {
  categories: Category[];
  musarTypes?: string[];
}) {
  const router = useRouter();
  const params = useSearchParams();
  const activeCategory = params.get("category") || "";
  const activeSize = params.get("size") || "";
  const activeType = params.get("type") || "";
  const currentSearch = params.get("search") || "";
  const [search, setSearch] = useState(currentSearch);

  const setCategory = (slug: string) => {
    const next = new URLSearchParams(params.toString());
    if (slug) next.set("category", slug);
    else next.delete("category");
    next.delete("size"); // clear size/type when switching category
    next.delete("type");
    router.push(`/products?${next.toString()}`);
  };

  const setSize = (size: string) => {
    const next = new URLSearchParams(params.toString());
    if (size) next.set("size", size);
    else next.delete("size");
    router.push(`/products?${next.toString()}`);
  };

  const setType = (type: string) => {
    const next = new URLSearchParams(params.toString());
    if (type) next.set("type", type);
    else next.delete("type");
    router.push(`/products?${next.toString()}`);
  };

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const next = new URLSearchParams(params.toString());
    if (search.trim()) next.set("search", search.trim());
    else next.delete("search");
    router.push(`/products?${next.toString()}`);
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submitSearch} className="relative">
        <SearchIcon className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-navy-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="ابحث عن منتج..."
          className="input !pr-11 !py-3.5"
        />
      </form>

      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setCategory("")}
          className={`badge border transition ${
            !activeCategory
              ? "border-gold bg-gold text-white"
              : "border-navy-950/15 text-navy-700 hover:border-gold/50"
          }`}
        >
          الكل
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(c.slug)}
            className={`badge border transition ${
              activeCategory === c.slug
                ? "border-gold bg-gold text-white"
                : "border-navy-950/15 text-navy-700 hover:border-gold/50"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* Size filter — only for the كمة category */}
      {activeCategory === KUMA_CATEGORY_SLUG && (
        <FilterPanel
          title="اختر المقاس"
          allLabel="كل المقاسات"
          options={KUMA_SIZES}
          active={activeSize}
          onSelect={setSize}
        />
      )}

      {/* Type filter — only for the المصار category */}
      {activeCategory === MUSAR_CATEGORY_SLUG && (
        <FilterPanel
          title="اختر النوع"
          allLabel="كل الأنواع"
          options={musarTypes}
          active={activeType}
          onSelect={setType}
        />
      )}
    </div>
  );
}

function FilterPanel({
  title,
  allLabel,
  options,
  active,
  onSelect,
}: {
  title: string;
  allLabel: string;
  options: string[];
  active: string;
  onSelect: (value: string) => void;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-navy-950/10 bg-white shadow-sm">
      <div className="flex items-center gap-2 border-b border-navy-950/10 bg-gradient-to-l from-gold/10 to-white px-4 py-3">
        <span className="inline-block h-4 w-1 rounded-full bg-gold" />
        <span className="text-sm font-bold text-navy-900">{title}</span>
      </div>
      <div className="flex flex-wrap gap-1.5 p-3">
        <Chip label={allLabel} selected={!active} onClick={() => onSelect("")} />
        {options.map((o) => (
          <Chip
            key={o}
            label={o}
            selected={active === o}
            onClick={() => onSelect(o)}
          />
        ))}
      </div>
    </div>
  );
}

function Chip({
  label,
  selected,
  onClick,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center justify-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1.5 text-center text-xs font-semibold transition ${
        selected
          ? "bg-gradient-to-b from-gold to-gold-dark text-white shadow-sm shadow-gold/30"
          : "bg-navy-50 text-navy-700 ring-1 ring-navy-950/10 hover:bg-white hover:text-gold-dark hover:ring-gold/60"
      }`}
    >
      {selected && <CheckIcon className="h-3 w-3" />}
      {label}
    </button>
  );
}
