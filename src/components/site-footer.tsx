import { ArrowUpRight } from "lucide-react";
import { siteConfig } from "@/config/site";

export function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-zinc-200/80 bg-white">
      <div className="mx-auto flex w-full max-w-5xl flex-col items-start justify-between gap-2 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:items-center sm:px-6">
        <p>
          <span className="font-medium text-zinc-700">{siteConfig.name}</span>
          {" · "}
          Bagian dari{" "}
          <span className="font-mono text-zinc-600">
            {siteConfig.parentDomain}
          </span>
        </p>

        <a
          href={siteConfig.repositoryUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-zinc-500 transition-colors hover:text-zinc-900"
        >
          GitHub Repository
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </footer>
  );
}
