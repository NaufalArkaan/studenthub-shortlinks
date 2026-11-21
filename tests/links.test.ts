import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { links, type LinkItem } from "@/config/links";
import {
  getAllLinks,
  getCategories,
  isValidHttpUrl,
  isValidSlug,
  resolvePathname,
  resolveShortlink,
  validateLinkConfig,
} from "@/lib/links";

describe("StudentHub Shortlinks configuration", () => {
  it("passes validation for all registered links", () => {
    const errors = validateLinkConfig(links);
    assert.deepEqual(errors, []);
  });

  it("exposes all registered links with go.studenthub.my.id domain", () => {
    const allLinks = getAllLinks();
    assert.equal(allLinks.length, Object.keys(links).length);

    for (const item of allLinks) {
      assert.equal(item.shortUrl, `https://go.studenthub.my.id/${item.slug}`);
      assert.equal(item.displayShortUrl, `go.studenthub.my.id/${item.slug}`);
      assert.equal(isValidHttpUrl(item.url), true);
    }
  });

  it("extracts unique categories in order", () => {
    const categories = getCategories(getAllLinks());
    assert.deepEqual(categories, [
      "Pembelajaran Mesin",
      "Basis Data",
      "Pemrograman Fungsional",
    ]);
  });
});

describe("Slug & URL validation", () => {
  it("accepts readable alphanumeric and hyphenated slugs", () => {
    assert.equal(isValidSlug("PM4"), true);
    assert.equal(isValidSlug("BD4"), true);
    assert.equal(isValidSlug("modul-1"), true);
    assert.equal(isValidSlug("colab-ai-2026"), true);
  });

  it("rejects unsafe or malformed slugs", () => {
    assert.equal(isValidSlug(""), false);
    assert.equal(isValidSlug("-PM4"), false);
    assert.equal(isValidSlug("PM4-"), false);
    assert.equal(isValidSlug("PM--4"), false);
    assert.equal(isValidSlug("PM4/extra"), false);
    assert.equal(isValidSlug("../etc/passwd"), false);
    assert.equal(isValidSlug("https://evil.com"), false);
    assert.equal(isValidSlug("PM 4"), false);
  });

  it("only allows valid HTTP and HTTPS destination URLs", () => {
    assert.equal(isValidHttpUrl("https://colab.research.google.com/"), true);
    assert.equal(isValidHttpUrl("http://example.com/resource"), true);
    assert.equal(isValidHttpUrl("javascript:alert(1)"), false);
    assert.equal(isValidHttpUrl("data:text/html,<h1>x</h1>"), false);
    assert.equal(isValidHttpUrl("ftp://example.com/file"), false);
    assert.equal(isValidHttpUrl("//evil.com"), false);
    assert.equal(isValidHttpUrl("/relative-path"), false);
    assert.equal(isValidHttpUrl(" https://example.com "), false);
  });
});

describe("Redirect mapping and security", () => {
  it("resolves registered slugs consistently regardless of letter case", () => {
    const exact = resolveShortlink("PM4");
    const lower = resolveShortlink("pm4");
    const mixed = resolveShortlink("Pm4");

    assert.ok(exact);
    assert.equal(exact.slug, "PM4");
    assert.equal(exact.url, links.PM4.url);
    assert.equal(lower?.slug, "PM4");
    assert.equal(mixed?.slug, "PM4");
  });

  it("resolves single-segment pathnames with or without trailing slash", () => {
    assert.equal(resolvePathname("/PM4")?.slug, "PM4");
    assert.equal(resolvePathname("/PM4/")?.slug, "PM4");
    assert.equal(resolvePathname("/bd4")?.slug, "BD4");
    assert.equal(resolvePathname("/PF3")?.slug, "PF3");
  });

  it("returns null for unregistered, root, multi-segment, or protocol-relative paths", () => {
    assert.equal(resolvePathname("/"), null);
    assert.equal(resolvePathname("/TIDAK-ADA"), null);
    assert.equal(resolvePathname("/PM4/extra"), null);
    assert.equal(resolvePathname("//evil.com"), null);
    assert.equal(resolvePathname("/https://evil.com"), null);
  });

  it("blocks invalid protocols even if misconfigured in link map", () => {
    const unsafeLinks: Record<string, LinkItem> = {
      SAFE: {
        url: "https://example.com/materi",
        title: "Materi Aman",
        description: "Link valid",
        category: "Umum",
      },
      XSS: {
        url: "javascript:alert(1)",
        title: "Unsafe",
        description: "Harus ditolak",
        category: "Umum",
      },
    };

    assert.equal(resolveShortlink("SAFE", unsafeLinks)?.url, "https://example.com/materi");
    assert.equal(resolveShortlink("XSS", unsafeLinks), null);
    assert.ok(validateLinkConfig(unsafeLinks).length > 0);
  });

  it("detects case-insensitive slug collisions in validation", () => {
    const duplicateLinks: Record<string, LinkItem> = {
      PM4: {
        url: "https://example.com/1",
        title: "Satu",
        description: "Desc",
        category: "Cat",
      },
      pm4: {
        url: "https://example.com/2",
        title: "Dua",
        description: "Desc",
        category: "Cat",
      },
    };

    const errors = validateLinkConfig(duplicateLinks);
    assert.equal(errors.length, 1);
    assert.match(errors[0], /bentrok/i);
  });
});
