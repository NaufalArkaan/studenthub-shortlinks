"use client";

import { useMemo, useState } from "react";
import { ArrowUpRight, Globe, Search, X } from "lucide-react";
import type { ResolvedLink } from "@/lib/links";
import { siteConfig } from "@/config/site";
import { CopyButton } from "@/components/copy-button";

interface LinkDirectoryProps {
  links: ResolvedLink[];
  categories: string[];
}

const ALL_CATEGORY = "Semua";

export function LinkDirectory({ links, categories }: LinkDirectoryProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(ALL_CATEGORY);

  const filteredLinks = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    return links.filter((item) => {
      const matchesCategory =
        selectedCategory === ALL_CATEGORY || item.category === selectedCategory;

      if (!matchesCategory) {
        return false;
      }

      if (!normalizedQuery) {
        return true;
      }

      return (
        item.slug.toLowerCase().includes(normalizedQuery) ||
        item.title.toLowerCase().includes(normalizedQuery) ||
        item.description.toLowerCase().includes(normalizedQuery) ||
        item.category.toLowerCase().includes(normalizedQuery) ||
        item.displayShortUrl.toLowerCase().includes(normalizedQuery)
      );
    });
  }, [links, query, selectedCategory]);

  const hasActiveFilter =
    query.trim().length > 0 || selectedCategory !== ALL_CATEGORY;

  function resetFilters() {
    setQuery("");
    setSelectedCategory(ALL_CATEGORY);
  }

  return (
    <section aria-labelledby="directory-heading" className="space-y-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <h2
          id="directory-heading"
          className="text-sm font-semibold tracking-tight text-zinc-900"
        >
          Daftar Shortlink Tersedia
        </h2>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari slug, judul, atau kategori..."
            aria-label="Cari shortlink"
            className="w-full rounded-lg border border-zinc-200 bg-white py-2 pr-8 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-0.5 text-zinc-400 transition-colors hover:text-zinc-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {categories.length > 1 && (
        <div
          className="flex flex-wrap items-center gap-2"
          role="group"
          aria-label="Filter kategori"
        >
          {[ALL_CATEGORY, ...categories].map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                aria-pressed={isActive}
                className={`cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-900"
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      )}

      {filteredLinks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-zinc-300 bg-white px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-900">
            Tidak ada shortlink yang cocok
          </p>
          <p className="mt-1 text-sm text-zinc-500">
            Coba ubah kata kunci pencarian atau pilih kategori lain.
          </p>
          {hasActiveFilter && (
            <button
              type="button"
              onClick={resetFilters}
              className="mt-4 inline-flex cursor-pointer items-center rounded-lg border border-zinc-200 bg-zinc-50 px-3.5 py-1.5 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-100 hover:text-zinc-900"
            >
              Reset filter
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredLinks.map((item) => (
            <article
              key={item.slug}
              className="flex flex-col justify-between gap-4 rounded-xl border border-zinc-200/90 bg-white p-5 transition-colors duration-150 hover:border-zinc-300"
            >
              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-md border border-zinc-200/80 bg-zinc-50 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
                    {item.category}
                  </span>

                  {item.destinationHost && (
                    <span className="inline-flex max-w-[210px] items-center gap-1 truncate font-mono text-[11px] text-zinc-400">
                      <Globe className="h-3 w-3 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item.destinationHost}</span>
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-base font-semibold tracking-tight text-zinc-900">
                    {item.title}
                  </h3>
                  <p className="mt-1 text-sm leading-relaxed text-zinc-600">
                    {item.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-2.5 rounded-lg border border-zinc-200/80 bg-zinc-50/90 p-2.5 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href={`/${item.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={`Buka ${item.displayShortUrl}`}
                  className="min-w-0 truncate font-mono text-xs transition-colors hover:text-zinc-900 sm:text-[13px]"
                >
                  <span className="text-zinc-400">{siteConfig.domain}/</span>
                  <span className="font-semibold text-zinc-900">
                    {item.slug}
                  </span>
                </a>

                <div className="flex shrink-0 items-center gap-1.5">
                  <CopyButton
                    text={item.shortUrl}
                    ariaLabel={`Salin shortlink ${item.displayShortUrl}`}
                  />
                  <a
                    href={`/${item.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Buka ${item.title} melalui ${item.displayShortUrl}`}
                    className="inline-flex items-center justify-center gap-1 rounded-md bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800"
                  >
                    <span>Buka</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
