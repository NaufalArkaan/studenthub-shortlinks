import Link from "next/link";
import type { Metadata } from "next";
import { ArrowLeft, Link2Off } from "lucide-react";
import { siteConfig } from "@/config/site";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";

export const metadata: Metadata = {
  title: "Shortlink Tidak Ditemukan",
  description: `Shortlink yang Anda akses tidak terdaftar di ${siteConfig.domain}.`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />

      <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-16 sm:px-6">
        <div className="w-full max-w-md rounded-2xl border border-zinc-200/90 bg-white p-8 text-center">
          <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-700">
            <Link2Off className="h-5 w-5" aria-hidden="true" />
          </div>

          <p className="mt-5 font-mono text-xs font-medium tracking-wider text-zinc-400 uppercase">
            Error 404
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-900">
            Shortlink tidak ditemukan
          </h1>

          <p className="mt-2.5 text-sm leading-relaxed text-zinc-600">
            Tautan yang Anda buka tidak terdaftar di{" "}
            <span className="font-mono text-xs font-medium text-zinc-800">
              {siteConfig.domain}
            </span>
            . Periksa kembali penulisan slug atau lihat daftar tautan aktif di
            halaman utama.
          </p>

          <div className="mt-6">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Kembali ke Halaman Utama
            </Link>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
