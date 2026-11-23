"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Lock,
  ShieldCheck,
} from "lucide-react";
import { siteConfig } from "@/config/site";

interface PasswordGateProps {
  authConfigured: boolean;
}

export function PasswordGate({ authConfigured }: PasswordGateProps) {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(
    authConfigured
      ? null
      : "Kata sandi akses belum dikonfigurasi pada server. Setel environment variable ACCESS_PASSWORD terlebih dahulu."
  );
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!authConfigured || isSubmitting) {
      return;
    }

    if (!password) {
      setError("Masukkan kata sandi terlebih dahulu.");
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
      };

      if (!response.ok || !data.ok) {
        setError(data.error ?? "Kata sandi salah. Silakan coba lagi.");
        setPassword("");
        return;
      }

      setPassword("");
      router.refresh();
    } catch {
      setError("Gagal terhubung ke server. Periksa koneksi Anda dan coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16">
      <div className="w-full max-w-md rounded-2xl border border-zinc-200/90 bg-white p-6 sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 text-zinc-800">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>

        <p className="mt-5 font-mono text-xs font-medium tracking-wider text-zinc-400 uppercase">
          Akses Terlindungi
        </p>

        <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-zinc-900">
          Masuk ke {siteConfig.name}
        </h1>

        <p className="mt-2 text-sm leading-relaxed text-zinc-600">
          Masukkan kata sandi untuk mengakses daftar shortlink di{" "}
          <span className="font-mono text-xs font-medium text-zinc-800">
            {siteConfig.domain}
          </span>
          .
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label
              htmlFor="access-password"
              className="block text-xs font-medium text-zinc-700"
            >
              Kata Sandi
            </label>
            <div className="relative mt-1.5">
              <input
                id="access-password"
                name="password"
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (error && authConfigured) {
                    setError(null);
                  }
                }}
                autoComplete="current-password"
                autoFocus
                disabled={!authConfigured || isSubmitting}
                placeholder="Masukkan kata sandi akses..."
                className="w-full rounded-lg border border-zinc-200 bg-white py-2.5 pr-10 pl-3.5 text-sm text-zinc-900 placeholder:text-zinc-400 transition-colors focus:border-zinc-400 focus:outline-none disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-400"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={!authConfigured || isSubmitting}
                aria-label={
                  showPassword
                    ? "Sembunyikan kata sandi"
                    : "Tampilkan kata sandi"
                }
                className="absolute top-1/2 right-2.5 -translate-y-1/2 cursor-pointer rounded p-1 text-zinc-400 transition-colors hover:text-zinc-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-xs leading-relaxed text-red-700"
            >
              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={!authConfigured || isSubmitting}
            className="inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>{isSubmitting ? "Memverifikasi..." : "Buka Akses"}</span>
            {!isSubmitting && (
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </form>

        <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-zinc-200/80 bg-zinc-50/90 px-3.5 py-3 text-xs leading-relaxed text-zinc-500">
          <ShieldCheck
            className="mt-0.5 h-4 w-4 shrink-0 text-zinc-400"
            aria-hidden="true"
          />
          <p>
            Tautan shortlink langsung (contoh:{" "}
            <span className="font-mono text-zinc-700">
              {siteConfig.domain}/&lt;slug&gt;
            </span>
            ) tetap dapat diakses secara publik tanpa memerlukan kata sandi.
          </p>
        </div>
      </div>
    </main>
  );
}
