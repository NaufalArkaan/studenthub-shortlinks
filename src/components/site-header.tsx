import Link from "next/link";
import { Link2 } from "lucide-react";
import { siteConfig } from "@/config/site";
import { LogoutButton } from "@/components/logout-button";

interface SiteHeaderProps {
  showLogout?: boolean;
}

export function SiteHeader({ showLogout = false }: SiteHeaderProps) {
  return (
    <header className="sticky top-0 z-10 border-b border-zinc-200/80 bg-white/85 backdrop-blur-sm">
      <div className="mx-auto flex h-14 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex min-w-0 items-center gap-2.5 text-zinc-900 transition-opacity hover:opacity-80"
        >
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-zinc-900 text-white">
            <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          <span className="truncate text-sm font-semibold tracking-tight">
            {siteConfig.name}
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden rounded-md border border-zinc-200/90 bg-zinc-50 px-2.5 py-1 font-mono text-xs text-zinc-600 sm:inline-block">
            {siteConfig.domain}
          </span>
          {!showLogout && (
            <span className="rounded-md border border-zinc-200/90 bg-zinc-50 px-2 py-1 font-mono text-[11px] text-zinc-600 sm:hidden">
              {siteConfig.domain}
            </span>
          )}
          {showLogout && <LogoutButton />}
        </div>
      </div>
    </header>
  );
}
