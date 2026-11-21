# StudentHub Links

Aplikasi URL shortener / link redirect sederhana, ringan, dan siap deploy ke Vercel untuk domain **`go.studenthub.my.id`** (bagian dari `studenthub.my.id`).

Dirancang khusus untuk membagikan tautan Google Colab, materi praktikum, project, dan link kolaborasi tanpa database, tanpa backend kompleks, dan mudah dikelola langsung melalui GitHub.

---

## Fitur Utama

- **Redirect HTTP 302 (`no-store`)**: Perubahan URL tujuan langsung berlaku tanpa terjebak cache permanen di browser.
- **Pengelolaan Link Terpusat Tanpa Database**: Seluruh shortlink cukup diatur dalam satu file konfigurasi ([`src/config/links.ts`](src/config/links.ts)).
- **Validasi & Keamanan**:
  - Hanya slug terdaftar yang akan diarahkan.
  - Mendukung huruf, angka, dan tanda hubung (`-`), serta pencocokan yang konsisten (case-insensitive).
  - Validasi protokol ketat (`http://` dan `https://`).
  - Query parameter diabaikan sehingga mencegah celah *open redirect*.
- **Landing Page Minimalis**: Menampilkan daftar shortlink aktif berdomain `go.studenthub.my.id`, kategori, pencarian cepat, tombol **Salin**, dan tombol **Buka**.
- **Halaman 404 Khusus**: Menampilkan pesan *"Shortlink tidak ditemukan"* secara rapi untuk slug yang tidak terdaftar.

---

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Icons**: [Lucide React](https://lucide.dev/)
- **Deployment**: [Vercel](https://vercel.com/)

---

## Struktur Project

```text
├── src/
│   ├── app/
│   │   ├── globals.css        # Konfigurasi Tailwind CSS & base styling
│   │   ├── icon.svg           # Favicon StudentHub Links
│   │   ├── layout.tsx         # Root layout & metadata SEO
│   │   ├── not-found.tsx      # Halaman 404 khusus untuk slug tidak terdaftar
│   │   ├── page.tsx           # Landing page go.studenthub.my.id
│   │   └── robots.ts          # Konfigurasi robots.txt
│   ├── components/
│   │   ├── copy-button.tsx    # Tombol copy shortlink dengan feedback status
│   │   ├── link-directory.tsx # Daftar shortlink, pencarian, dan filter kategori
│   │   ├── site-footer.tsx    # Footer situs
│   │   └── site-header.tsx    # Header navigasi & branding
│   ├── config/
│   │   ├── links.ts           # Konfigurasi terpusat seluruh shortlink
│   │   └── site.ts            # Metadata & konfigurasi domain
│   ├── lib/
│   │   └── links.ts           # Validasi slug/URL & logic pemetaan redirect
│   └── proxy.ts               # Handler HTTP 302 redirect untuk slug terdaftar
├── tests/
│   ├── links.test.ts          # Unit test validasi & redirect mapping
│   └── register.mjs           # Resolver path alias untuk Node test runner
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Instalasi

Pastikan **Node.js 20+** (disarankan Node.js 24 LTS) dan `npm` sudah terpasang.

```bash
git clone https://github.com/NaufalArkaan/studenthub-shortlinks.git
cd studenthub-shortlinks
npm install
```

---

## Local Development

Jalankan server pengembangan lokal:

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) di browser.

Perintah pengujian & pemeriksaan kualitas kode:

```bash
npm run lint       # ESLint check
npm run typecheck  # TypeScript type check
npm test           # Unit test validasi & redirect mapping
npm run build      # Production build check
```

---

## Contoh Konfigurasi Link

Seluruh link disimpan di [`src/config/links.ts`](src/config/links.ts):

```ts
export const links = {
  PM4: {
    url: "https://colab.research.google.com/",
    title: "Pembelajaran Mesin Modul 4",
    description: "Google Colab praktikum Modul 4",
    category: "Pembelajaran Mesin",
  },
  PM5: {
    url: "https://colab.research.google.com/",
    title: "Pembelajaran Mesin Modul 5",
    description: "Google Colab praktikum Modul 5",
    category: "Pembelajaran Mesin",
  },
  BD4: {
    url: "https://colab.research.google.com/",
    title: "Basis Data Modul 4",
    description: "Google Colab praktikum Modul 4",
    category: "Basis Data",
  },
  PF3: {
    url: "https://colab.research.google.com/",
    title: "Pemrograman Fungsional Modul 3",
    description: "Google Colab praktikum Modul 3",
    category: "Pemrograman Fungsional",
  },
} satisfies Record<string, LinkItem>;
```

> **Catatan**: URL `https://colab.research.google.com/` pada konfigurasi awal adalah placeholder. Ganti dengan URL Google Colab atau resource asli Anda.

---

## Cara Menambahkan Shortlink Baru

1. Buka file [`src/config/links.ts`](src/config/links.ts).
2. Tambahkan entri baru ke dalam objek `links`:

```ts
NEWLINK: {
  url: "https://example.com",
  title: "Nama Link",
  description: "Deskripsi",
  category: "Kategori",
}
```

3. Pastikan aturan berikut terpenuhi:
   - Slug hanya menggunakan huruf, angka, dan tanda hubung (`-`), tanpa spasi atau slash (contoh: `PM6`, `BD-UAS`, `project-akhir`).
   - Tidak ada dua slug yang sama meskipun berbeda huruf besar/kecil (misalnya `PM4` dan `pm4`), karena pencocokan slug bersifat *case-insensitive*.
   - URL tujuan harus diawali dengan `https://` atau `http://`.
4. Jalankan `npm test` untuk memverifikasi konfigurasi.
5. Commit dan push ke GitHub — Vercel akan melakukan redeploy otomatis.

---

## Cara Mengubah URL Tujuan

1. Buka file [`src/config/links.ts`](src/config/links.ts).
2. Ubah properti `url` pada slug yang ingin diperbarui (atau perbarui `title`, `description`, dan `category` jika perlu).
3. Commit dan push perubahan ke branch utama (`main`).
4. Karena aplikasi menggunakan HTTP **302** dengan header `Cache-Control: no-store, max-age=0`, perubahan URL tujuan akan langsung berlaku segera setelah deployment Vercel selesai.

---

## Cara Deploy ke Vercel

Aplikasi ini tidak memerlukan VPS, database, ataupun environment variable tambahan.

1. Push repository ke GitHub (`https://github.com/NaufalArkaan/studenthub-shortlinks`).
2. Masuk ke [Vercel Dashboard](https://vercel.com/dashboard) dan pilih **Add New → Project**.
3. Pilih repository **`studenthub-shortlinks`** lalu klik **Import**.
4. Biarkan pengaturan build default Next.js:
   - **Framework Preset**: `Next.js`
   - **Build Command**: `next build`
   - **Output Directory**: *(otomatis)*
5. Klik **Deploy** dan tunggu hingga proses build selesai.

---

## Cara Menghubungkan Custom Domain `go.studenthub.my.id`

Setelah deployment pertama di Vercel berhasil:

1. Buka project di Vercel Dashboard → masuk ke tab **Settings → Domains**.
2. Masukkan **`go.studenthub.my.id`** lalu klik **Add**.
3. Vercel akan menampilkan instruksi DNS record yang perlu ditambahkan pada penyedia DNS domain `studenthub.my.id` (umumnya berupa record **CNAME**):
   - **Type**: `CNAME`
   - **Name / Host**: `go`
   - **Value / Target**: `cname.vercel-dns.com` *(atau nilai spesifik yang ditampilkan oleh dashboard Vercel)*
   - **TTL**: `Auto` / default
4. Simpan perubahan DNS di registrar / DNS provider Anda (Cloudflare, Niagahoster, DomaiNesia, Namecheap, dsb.).
   - Jika menggunakan Cloudflare, pastikan status proxy disetel ke **DNS only (awan abu-abu)** terlebih dahulu agar verifikasi SSL Vercel berjalan lancar.
5. Tunggu propagasi DNS (biasanya beberapa menit hingga maksimal 24 jam). Setelah status di Vercel berubah menjadi **Valid Configuration**, HTTPS akan aktif otomatis dan `https://go.studenthub.my.id` siap digunakan.
