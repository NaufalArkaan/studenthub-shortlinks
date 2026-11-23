import { cookies } from "next/headers";
import { CornerDownRight } from "lucide-react";
import { siteConfig } from "@/config/site";
import {
  isAuthConfigured,
  SESSION_COOKIE_NAME,
  verifySessionToken,
} from "@/lib/auth";
import { getAllLinks, getCategories } from "@/lib/links";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { LinkDirectory } from "@/components/link-directory";
import { PasswordGate } from "@/components/password-gate";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  const isAuthenticated = verifySessionToken(sessionToken);

  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen flex-col">
        <SiteHeader />
        <PasswordGate authConfigured={isAuthConfigured()} />
        <SiteFooter />
      </div>
    );
  }

  const allLinks = getAllLinks();
  const categories = getCategories(allLinks);

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader showLogout />

      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6 sm:py-14">
        <section className="max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-600">
            <span
              className="h-1.5 w-1.5 rounded-full bg-zinc-900"
              aria-hidden="true"
            />
            Layanan Shortlink StudentHub
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-zinc-900 sm:text-4xl">
            {siteConfig.name}
          </h1>

          <p className="mt-3 text-base leading-relaxed text-zinc-600">
            Domain{" "}
            <span className="font-mono text-sm font-medium text-zinc-900">
              {siteConfig.domain}
            </span>{" "}
            digunakan untuk membagikan tautan ringkas menuju Google Colab,
            materi praktikum, project, dan resource kolaborasi agar lebih mudah
            diakses dan dibagikan.
          </p>
        </section>

        <div className="mt-6 flex flex-col justify-between gap-3 rounded-xl border border-zinc-200/80 bg-white px-4 py-3.5 text-sm text-zinc-600 sm:flex-row sm:items-center">
          <p className="flex items-start gap-2.5 sm:items-center">
            <CornerDownRight
              className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400 sm:mt-0"
              aria-hidden="true"
            />
            <span>
              Setiap shortlink di bawah merupakan shortcut langsung yang akan
              mengarahkan Anda ke halaman resource tujuan.
            </span>
          </p>

          <div className="flex shrink-0 items-center gap-3 font-mono text-xs text-zinc-500 tabular-nums">
            <span>{allLinks.length} tautan</span>
            <span aria-hidden="true">·</span>
            <span>{categories.length} kategori</span>
          </div>
        </div>

        <div className="mt-8">
          <LinkDirectory links={allLinks} categories={categories} />
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
