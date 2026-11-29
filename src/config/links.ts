export interface LinkItem {
  url: string;
  title: string;
  description: string;
  category: string;
}

/**
 * Daftar shortlink terpusat untuk go.studenthub.my.id.
 *
 * Untuk menambahkan shortlink baru, cukup tambahkan entri baru pada objek `links`
 * dengan key berupa slug (huruf, angka, dan tanda hubung) serta URL tujuan HTTP/HTTPS.
 *
 * Catatan: URL Google Colab di bawah adalah placeholder.
 * Ganti setiap `url` dengan tautan Google Colab atau resource tujuan yang sebenarnya.
 */
export const links = {
  PM4: {
    url: "https://colab.research.google.com/drive/1J7EIMxZDAJwzqgAnOydE_MJHbBJudzPi?usp=sharing",
    title: "Pembelajaran Mesin Modul 4",
    description: "Google Colab praktikum Modul 4",
    category: "Pembelajaran Mesin",
  },
  PM5: {
    url: "https://colab.research.google.com/drive/12ctcQ3_iXP61MFB-i4pcYoVHJbXT_Vgp?usp=sharing",
    title: "Pembelajaran Mesin Modul 5",
    description: "Google Colab praktikum Modul 5",
    category: "Pembelajaran Mesin",
  },
  EP1: {
    url: "https://ppt-etprof.vercel.app/",
    title: "Etika dan Profesi Slide PPT",
    description: "Slide PPT MPASI SMART",
    category: "Etika dan Profesi",
  },
  PF3: {
    url: "https://colab.research.google.com/",
    title: "Pemrograman Fungsional Modul 3",
    description: "Google Colab praktikum Modul 3",
    category: "Pemrograman Fungsional",
  },
} satisfies Record<string, LinkItem>;

export type LinkSlug = keyof typeof links;
