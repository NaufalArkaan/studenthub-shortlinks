import { links, type LinkItem } from "@/config/links";
import { siteConfig } from "@/config/site";

/**
 * Valid slug format: alphanumeric segments separated by single hyphens.
 * Examples: PM4, BD4, modul-1, colab-ai-2026
 */
const SLUG_PATTERN = /^[A-Za-z0-9]+(?:-[A-Za-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 100;

export interface ResolvedLink extends LinkItem {
  slug: string;
  shortUrl: string;
  displayShortUrl: string;
  destinationHost: string;
}

export function isValidSlug(slug: string): boolean {
  return slug.length > 0 && slug.length <= MAX_SLUG_LENGTH && SLUG_PATTERN.test(slug);
}

export function isValidHttpUrl(rawUrl: string): boolean {
  if (!rawUrl || rawUrl !== rawUrl.trim()) {
    return false;
  }

  try {
    const parsed = new URL(rawUrl);
    return (
      (parsed.protocol === "http:" || parsed.protocol === "https:") &&
      parsed.hostname.length > 0
    );
  } catch {
    return false;
  }
}

export function getDestinationHost(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

function toResolvedLink(slug: string, item: LinkItem): ResolvedLink {
  return {
    slug,
    url: item.url,
    title: item.title,
    description: item.description,
    category: item.category,
    shortUrl: `${siteConfig.baseUrl}/${slug}`,
    displayShortUrl: `${siteConfig.domain}/${slug}`,
    destinationHost: getDestinationHost(item.url),
  };
}

export function buildLinkIndex(
  sourceLinks: Record<string, LinkItem> = links
): Map<string, ResolvedLink> {
  const index = new Map<string, ResolvedLink>();

  for (const [slug, item] of Object.entries(sourceLinks)) {
    if (!isValidSlug(slug) || !isValidHttpUrl(item.url)) {
      continue;
    }

    const normalizedKey = slug.toLowerCase();
    if (index.has(normalizedKey)) {
      continue;
    }

    index.set(normalizedKey, toResolvedLink(slug, item));
  }

  return index;
}

const defaultLinkIndex = buildLinkIndex(links);

export function resolveShortlink(
  rawSlug: string,
  sourceLinks?: Record<string, LinkItem>
): ResolvedLink | null {
  if (!isValidSlug(rawSlug)) {
    return null;
  }

  const index = sourceLinks ? buildLinkIndex(sourceLinks) : defaultLinkIndex;
  const resolved = index.get(rawSlug.toLowerCase()) ?? null;

  if (!resolved || !isValidHttpUrl(resolved.url)) {
    return null;
  }

  return resolved;
}

/**
 * Resolves a single-segment request pathname (e.g. "/PM4" or "/PM4/")
 * against registered shortlinks. Ignores query parameters and rejects
 * multi-segment, root, or malformed paths.
 */
export function resolvePathname(
  pathname: string,
  sourceLinks?: Record<string, LinkItem>
): ResolvedLink | null {
  if (!pathname.startsWith("/") || pathname === "/" || pathname.startsWith("//")) {
    return null;
  }

  const trimmed = pathname.endsWith("/") ? pathname.slice(1, -1) : pathname.slice(1);
  if (!trimmed || trimmed.includes("/")) {
    return null;
  }

  return resolveShortlink(trimmed, sourceLinks);
}

export function getAllLinks(
  sourceLinks?: Record<string, LinkItem>
): ResolvedLink[] {
  const index = sourceLinks ? buildLinkIndex(sourceLinks) : defaultLinkIndex;
  return Array.from(index.values());
}

export function getCategories(items: ResolvedLink[]): string[] {
  const seen = new Set<string>();
  const categories: string[] = [];

  for (const item of items) {
    if (!seen.has(item.category)) {
      seen.add(item.category);
      categories.push(item.category);
    }
  }

  return categories;
}

export function validateLinkConfig(
  sourceLinks: Record<string, LinkItem> = links
): string[] {
  const errors: string[] = [];
  const seenNormalized = new Map<string, string>();

  for (const [slug, item] of Object.entries(sourceLinks)) {
    if (!isValidSlug(slug)) {
      errors.push(
        `Slug "${slug}" tidak valid. Gunakan huruf, angka, dan tanda hubung saja.`
      );
    }

    const normalized = slug.toLowerCase();
    const existing = seenNormalized.get(normalized);
    if (existing) {
      errors.push(
        `Slug "${slug}" bentrok dengan "${existing}" (pencocokan slug bersifat case-insensitive).`
      );
    } else {
      seenNormalized.set(normalized, slug);
    }

    if (!isValidHttpUrl(item.url)) {
      errors.push(
        `URL untuk slug "${slug}" tidak valid: "${item.url}". Harus menggunakan protokol HTTP atau HTTPS.`
      );
    }

    if (!item.title.trim()) {
      errors.push(`Judul untuk slug "${slug}" tidak boleh kosong.`);
    }

    if (!item.category.trim()) {
      errors.push(`Kategori untuk slug "${slug}" tidak boleh kosong.`);
    }
  }

  return errors;
}
