# StudentHub Links

Aplikasi URL shortener / link redirect sederhana, ringan, dan siap deploy ke Vercel untuk domain **`go.studenthub.my.id`** (bagian dari `studenthub.my.id`).

Dirancang khusus untuk membagikan tautan Google Colab, materi praktikum, project, dan link kolaborasi tanpa database, tanpa backend kompleks, dan mudah dikelola langsung melalui GitHub.

---

## Fitur Utama

- **Redirect Publik HTTP 302 (`no-store`)**: Setiap shortlink (`go.studenthub.my.id/<slug>`) tetap dapat diakses secara publik oleh siapa saja tanpa kata sandi, dan perubahan URL tujuan langsung berlaku tanpa terjebak cache permanen.
- **Proteksi Kata Sandi Halaman Utama**: Root domain (`go.studenthub.my.id/`) dilindungi gerbang kata sandi berbasis server (`ACCESS_PASSWORD` pada environment variable) sehingga daftar seluruh shortlink tidak terlihat oleh publik jika slug dihapus dari URL.
  - Verifikasi kata sandi _constant-time_ (`SHA-256` + `timingSafeEqual`).
  - Sesi bertanda tangan kriptografis (`HMAC-SHA256`) dalam cookie `HttpOnly`, `SameSite=Lax`, dan `Secure` (HTTPS).
  - Data daftar link tidak pernah dikirim ke browser sebelum autentikasi valid.
  - Dilengkapi _rate limiting_ (maksimal 5 percobaan gagal per 15 menit per IP), proteksi _same-origin_, dan tombol **Kunci** untuk menutup akses kembali.
- **Pengelolaan Link Terpusat Tanpa Database**: Seluruh shortlink cukup diatur dalam satu file konfigurasi ([`src/config/links.ts`](src/config/links.ts)).
- **Validasi & Keamanan Redirect**:
  - Hanya slug terdaftar yang akan diarahkan.
  - Mendukung huruf, angka, dan tanda hubung (`-`), serta pencocokan yang konsisten (_case-insensitive_).
  - Validasi protokol ketat (`http://` dan `https://`).
  - Query parameter diabaikan sehingga mencegah celah _open redirect_.
- **Landing Page Minimalis**: Setelah kata sandi diverifikasi, menampilkan daftar shortlink aktif berdomain `go.studenthub.my.id`, kategori, pencarian cepat, tombol **Salin**, dan tombol **Buka**.
- **Halaman 404 Khusus**: Menampilkan pesan _"Shortlink tidak ditemukan"_ secara rapi untuk slug yang tidak terdaftar tanpa membocorkan daftar tautan.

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
│   │   ├── api/auth/
│   │   │   ├── login/route.ts   # Endpoint verifikasi password & penerbitan cookie sesi
│   │   │   └── logout/route.ts  # Endpoint penguncian sesi (hapus cookie)
│   │   ├── globals.css          # Konfigurasi Tailwind CSS & base styling
│   │   ├── icon.svg             # Favicon StudentHub Links
│   │   ├── layout.tsx           # Root layout & metadata SEO
│   │   ├── not-found.tsx        # Halaman 404 khusus untuk slug tidak terdaftar
│   │   ├── page.tsx             # Landing page go.studenthub.my.id (dilindungi password)
│   │   └── robots.ts            # Konfigurasi robots.txt
│   ├── components/
│   │   ├── copy-button.tsx      # Tombol copy shortlink dengan feedback status
│   │   ├── link-directory.tsx   # Daftar shortlink, pencarian, dan filter kategori
│   │   ├── logout-button.tsx    # Tombol Kunci pada header saat sesi aktif
│   │   ├── password-gate.tsx    # Form verifikasi kata sandi sebelum masuk halaman utama
│   │   ├── site-footer.tsx      # Footer situs
│   │   └── site-header.tsx      # Header navigasi & branding
│   ├── config/
│   │   ├── links.ts             # Konfigurasi terpusat seluruh shortlink
│   │   └── site.ts              # Metadata & konfigurasi domain
│   ├── lib/
│   │   ├── auth.ts              # Verifikasi password constant-time & token HMAC-SHA256
│   │   ├── links.ts             # Validasi slug/URL & logic pemetaan redirect
│   │   └── rate-limit.ts        # Pembatasan percobaan login gagal (anti brute-force)
│   └── proxy.ts                 # Handler HTTP 302 redirect publik untuk slug terdaftar
├── tests/
│   ├── auth.test.ts             # Unit test autentikasi, token sesi, & rate limiting
│   ├── links.test.ts            # Unit test validasi & redirect mapping
│   └── register.mjs             # Resolver path alias untuk Node test runner
├── .env.example                 # Contoh konfigurasi environment variable
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## Instalasi & Konfigurasi Environment

Pastikan **Node.js 20+** (disarankan Node.js 24 LTS) dan `npm` sudah terpasang.

```bash
git clone https://github.com/NaufalArkaan/studenthub-shortlinks.git
cd studenthub-shortlinks
npm install
```

Salin `.env.example` menjadi `.env.local` lalu atur kata sandi akses:

```env
ACCESS_PASSWORD=kata-sandi-anda
```

> **Penting**: Jangan pernah meng-commit `.env.local` ke GitHub. File `.env.local` sudah otomatis diabaikan oleh `.gitignore`. Mengubah nilai `ACCESS_PASSWORD` juga otomatis membatalkan seluruh sesi cookie lama.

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
npm test           # Unit test redirect mapping & keamanan autentikasi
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
   - Tidak ada dua slug yang sama meskipun berbeda huruf besar/kecil (misalnya `PM4` dan `pm4`), karena pencocokan slug bersifat _case-insensitive_.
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

Aplikasi ini tidak memerlukan VPS maupun database.

1. Push repository ke GitHub (`https://github.com/NaufalArkaan/studenthub-shortlinks`).
2. Masuk ke [Vercel Dashboard](https://vercel.com/dashboard) dan pilih **Add New → Project** (atau buka project yang sudah ada).
3. Masuk ke **Settings → Environment Variables** lalu tambahkan:
   - **Key**: `ACCESS_PASSWORD`
   - **Value**: _(masukkan kata sandi akses Anda)_
   - **Environment**: Production, Preview, Development
4. Klik **Deploy** / **Redeploy** agar environment variable aktif.

> Jika `ACCESS_PASSWORD` belum disetel di Vercel, shortlink publik (`/<slug>`) tetap berjalan normal, sedangkan halaman utama (`/`) akan menolak login secara aman (_fail-closed_) hingga variabel tersebut dikonfigurasi.

---

## Cara Menghubungkan Custom Domain `go.studenthub.my.id`

Setelah deployment di Vercel berhasil:

1. Buka project di Vercel Dashboard → masuk ke tab **Settings → Domains**.
2. Masukkan **`go.studenthub.my.id`** lalu klik **Add**.
3. Tambahkan DNS record di penyedia DNS domain `studenthub.my.id` sesuai instruksi Vercel (umumnya record **CNAME**):
   - **Type**: `CNAME`
   - **Name / Host**: `go`
   - **Value / Target**: `cname.vercel-dns.com` _(atau nilai spesifik yang ditampilkan oleh dashboard Vercel)_
   - **TTL**: `Auto` / default
4. Simpan perubahan DNS. Jika memakai Cloudflare, setel ke **DNS only (awan abu-abu)** terlebih dahulu agar verifikasi SSL Vercel lancar.
5. Setelah status di Vercel menjadi **Valid Configuration**, HTTPS aktif otomatis dan `https://go.studenthub.my.id` siap digunakan.
