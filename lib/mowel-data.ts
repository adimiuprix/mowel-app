export type Currency = "IDR" | "USD";

export type ProductSlug =
  | "coding-plan"
  | "paket-token"
  | "studio-gambar"
  | "sprint-2-hari"
  | "paket-weekend"
  | "jam-pakai";

export interface ProductTier {
  id: string;
  name: string;
  priceIdr: number;
  periodLabel: string;
  features: string[];
  buttonLabel: string;
  recommended?: boolean;
}

export interface ProductDefinition {
  slug: ProductSlug;
  name: string;
  shortDesc: string;
  accent: string;
  accentMuted: string;
  accentGlow: string;
  iconKey:
    | "code"
    | "cube"
    | "image"
    | "bolt"
    | "calendar"
    | "clock";
  headlineLead: string;
  headlineAccent: string;
  headlineEnd?: string;
  subtitle: string;
  pills: string[];
  summaryTitle?: string;
  summaryRows: { label: string; value: string }[];
  highlights: { title: string; description: string }[];
  tiers: ProductTier[];
  defaultTierId: string;
  steps: { number: string; title: string; description: string }[];
  faqs: { question: string; answer: string }[];
  ctaHeadline: string;
  hasTimerWidget?: boolean;
}

export const IDR_PER_USD = 16000;

export function formatCurrency(
  amountIdr: number,
  currency: Currency,
  options?: { decimalsUsd?: number }
): string {
  if (currency === "IDR") {
    return `Rp ${Math.round(amountIdr).toLocaleString("id-ID")}`;
  }
  const usd = amountIdr / IDR_PER_USD;
  const decimals =
    options?.decimalsUsd !== undefined
      ? options.decimalsUsd
      : usd < 10
        ? 2
        : 0;
  return `$${usd.toLocaleString("en-US", {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export const PRODUCTS: Record<ProductSlug, ProductDefinition> = {
  "coding-plan": {
    slug: "coding-plan",
    name: "Coding Plan",
    shortDesc: "Langganan agent coding per 5 jam, minggu, dan bulan.",
    accent: "#C5F154",
    accentMuted: "rgba(197, 241, 84, 0.14)",
    accentGlow: "rgba(197, 241, 84, 0.16)",
    iconKey: "code",
    headlineLead: "Langganan untuk",
    headlineAccent: "coding agent.",
    subtitle:
      "Pilih Basic, Pro, atau MAX. Tiap paket punya jatah pemakaian per 5 jam, minggu, dan bulan, dan sisa jatahnya bisa kamu cek di dashboard.",
    pills: ["Claude Code", "Codex", "OpenCode", "Cline"],
    summaryRows: [
      { label: "Periode jatah", value: "5 jam · 7 hari · 30 hari" },
      { label: "Cocok untuk", value: "Coding agent di terminal" },
      { label: "Cek sisa jatah", value: "Di dashboard" },
      { label: "Pembayaran", value: "QRIS, dalam Rupiah" },
    ],
    highlights: [
      {
        title: "Jatah berlapis",
        description:
          "Limit per 5 jam, minggu, dan bulan menjaga pemakaian tetap terkontrol.",
      },
      {
        title: "Siap untuk agent",
        description:
          "Hubungkan agent favoritmu lewat Mowel Helper dalam beberapa langkah.",
      },
      {
        title: "Pantau lewat dashboard",
        description:
          "Lihat sisa jatah tiap periode tanpa menghitung token sendiri.",
      },
    ],
    tiers: [
      {
        id: "basic",
        name: "BASIC",
        priceIdr: 149000,
        periodLabel: "per bulan",
        features: [
          "Jatah per 5 jam: 40 request",
          "Jatah per minggu: 450 request",
          "Jatah per bulan: 1.800 request",
          "Model: Sonnet 4.5, Haiku 4.5, GPT-5 Mini",
        ],
        buttonLabel: "Pilih Basic",
      },
      {
        id: "pro",
        name: "PRO",
        priceIdr: 349000,
        periodLabel: "per bulan",
        recommended: true,
        features: [
          "Jatah per 5 jam: 120 request",
          "Jatah per minggu: 1.400 request",
          "Jatah per bulan: 5.500 request",
          "Model: Semua Claude, GPT & Gemini Pro",
        ],
        buttonLabel: "Pilih Pro",
      },
      {
        id: "max",
        name: "MAX",
        priceIdr: 799000,
        periodLabel: "per bulan",
        features: [
          "Jatah per 5 jam: 360 request",
          "Jatah per minggu: 4.200 request",
          "Jatah per bulan: 16.000 request",
          "Model: Prioritas penuh + Opus 4.5 & GPT Pro",
        ],
        buttonLabel: "Pilih MAX",
      },
    ],
    defaultTierId: "pro",
    steps: [
      {
        number: "01",
        title: "Pilih paket",
        description:
          "Pilih Basic, Pro, atau MAX sesuai kebutuhan coding kamu.",
      },
      {
        number: "02",
        title: "Bayar lewat QRIS",
        description:
          "Selesaikan pembayaran dalam Rupiah, tanpa kartu kredit.",
      },
      {
        number: "03",
        title: "Jalankan helper",
        description:
          "Jalankan npx @mowel/helper, pilih agent, lalu masukkan API key.",
      },
    ],
    faqs: [
      {
        question: "Apa bedanya Basic, Pro, dan MAX?",
        answer:
          "Perbedaannya ada pada besar jatah pemakaian per 5 jam, minggu, dan bulan, serta akses ke model flagship seperti Claude Opus 4.5 pada paket MAX.",
      },
      {
        question: "Di mana saya melihat sisa jatah?",
        answer:
          "Sisa jatah untuk jendela 5 jam, mingguan, dan bulanan ditampilkan real-time di halaman dashboard dan lewat header respons API.",
      },
      {
        question: "Agent apa saja yang bisa dipakai?",
        answer:
          "Semua coding agent yang mendukung protokol OpenAI atau Anthropic, termasuk Claude Code, OpenAI Codex CLI, OpenCode, Cline, dan Cursor.",
      },
    ],
    ctaHeadline: "Siap mulai dengan Coding Plan?",
  },
  "paket-token": {
    slug: "paket-token",
    name: "Paket Token",
    shortDesc: "Kuota token sekali beli dengan masa aktif fleksibel.",
    accent: "#6EE7B7",
    accentMuted: "rgba(110, 231, 183, 0.14)",
    accentGlow: "rgba(110, 231, 183, 0.16)",
    iconKey: "cube",
    headlineLead: "Beli sekali,",
    headlineAccent: "pakai seperlunya.",
    subtitle:
      "Kuota token sekali beli yang aktif mulai 1 jam sampai 7 hari. Cocok untuk kebutuhan singkat tanpa langganan bulanan.",
    pills: ["1 jam", "1 hari", "7 hari"],
    summaryRows: [
      { label: "Masa aktif", value: "1 jam sampai 7 hari" },
      { label: "Jenis kuota", value: "Token, sekali beli" },
      { label: "Langganan", value: "Tidak ada" },
      { label: "Pembayaran", value: "QRIS, dalam Rupiah" },
    ],
    highlights: [
      {
        title: "Sekali beli",
        description:
          "Bayar satu kali untuk kuota token yang kamu butuhkan.",
      },
      {
        title: "Masa aktif fleksibel",
        description:
          "Pilih durasi dari 1 jam sampai 7 hari sesuai pekerjaanmu.",
      },
      {
        title: "Tanpa komitmen bulanan",
        description: "Tidak ada langganan yang perlu dibatalkan.",
      },
    ],
    tiers: [
      {
        id: "1-jam",
        name: "PAKET 1 JAM",
        priceIdr: 29000,
        periodLabel: "sekali beli",
        features: [
          "Masa aktif: 1 jam sejak request pertama",
          "Kuota token: 1,5 juta token",
          "Semua model teks & coding",
        ],
        buttonLabel: "Pilih Paket 1 jam",
      },
      {
        id: "1-hari",
        name: "PAKET 1 HARI",
        priceIdr: 79000,
        periodLabel: "sekali beli",
        recommended: true,
        features: [
          "Masa aktif: 24 jam penuh",
          "Kuota token: 5 juta token",
          "Semua model teks, coding & vision",
        ],
        buttonLabel: "Pilih Paket 1 hari",
      },
      {
        id: "7-hari",
        name: "PAKET 7 HARI",
        priceIdr: 249000,
        periodLabel: "sekali beli",
        features: [
          "Masa aktif: 7 hari kalender",
          "Kuota token: 18 juta token",
          "Semua model termasuk flagship",
        ],
        buttonLabel: "Pilih Paket 7 hari",
      },
    ],
    defaultTierId: "1-hari",
    steps: [
      {
        number: "01",
        title: "Pilih durasi",
        description: "Tentukan masa aktif paket, dari 1 jam sampai 7 hari.",
      },
      {
        number: "02",
        title: "Bayar lewat QRIS",
        description: "Selesaikan pembayaran dalam Rupiah.",
      },
      {
        number: "03",
        title: "Pakai dengan API key",
        description:
          "Kuota aktif dan bisa dipakai di aplikasi atau agent kamu.",
      },
    ],
    faqs: [
      {
        question: "Kapan masa aktif paket dimulai?",
        answer:
          "Masa aktif dihitung sejak pembayaran QRIS berhasil dikonfirmasi, atau sejak request API pertama pada mode aktivasi manual.",
      },
      {
        question: "Apa yang terjadi saat kuota habis?",
        answer:
          "Pemakaian otomatis berpindah ke saldo PAYG jika masih tersedia, atau berhenti dengan status HTTP 402 tanpa biaya tak terduga.",
      },
      {
        question: "Bisakah dipakai bersama saldo PAYG?",
        answer:
          "Bisa. Sistem memprioritaskan kuota Paket Token yang masa aktifnya paling dekat habis sebelum menyentuh saldo PAYG.",
      },
    ],
    ctaHeadline: "Siap mulai dengan Paket Token?",
  },
  "studio-gambar": {
    slug: "studio-gambar",
    name: "Studio Gambar",
    shortDesc: "Buat gambar AI lewat satu API dengan paket kredit.",
    accent: "#FB9274",
    accentMuted: "rgba(251, 146, 116, 0.14)",
    accentGlow: "rgba(251, 146, 116, 0.16)",
    iconKey: "image",
    headlineLead: "Ubah teks jadi",
    headlineAccent: "gambar.",
    subtitle:
      "Buat gambar dengan model AI lewat satu API. Tulis prompt, pilih model, dan ambil hasilnya.",
    pills: ["Teks ke gambar", "Beberapa model"],
    summaryRows: [
      { label: "Output", value: "Gambar" },
      { label: "Input", value: "Prompt teks" },
      { label: "Model", value: "GPT Image, Imagen 4, Flux Pro" },
      { label: "Pembayaran", value: "QRIS, dalam Rupiah" },
    ],
    highlights: [
      {
        title: "Lewat satu API",
        description:
          "Kirim prompt dan terima gambar tanpa mengurus banyak penyedia.",
      },
      {
        title: "Pilih model yang cocok",
        description:
          "Bandingkan model gambar sesuai gaya dan kebutuhanmu.",
      },
      {
        title: "Hasil siap pakai",
        description:
          "Ambil gambar langsung untuk dipakai di aplikasi atau desainmu.",
      },
    ],
    tiers: [
      {
        id: "kredit-s",
        name: "KREDIT S",
        priceIdr: 49000,
        periodLabel: "sekali beli",
        features: [
          "Kredit gambar: 60 render HD",
          "Masa aktif: 30 hari",
          "Akses semua model gambar",
        ],
        buttonLabel: "Pilih Kredit S",
      },
      {
        id: "kredit-m",
        name: "KREDIT M",
        priceIdr: 129000,
        periodLabel: "sekali beli",
        recommended: true,
        features: [
          "Kredit gambar: 180 render HD",
          "Masa aktif: 60 hari",
          "Akses semua model gambar + batch",
        ],
        buttonLabel: "Pilih Kredit M",
      },
      {
        id: "kredit-l",
        name: "KREDIT L",
        priceIdr: 329000,
        periodLabel: "sekali beli",
        features: [
          "Kredit gambar: 520 render HD",
          "Masa aktif: 90 hari",
          "Prioritas antrean + resolusi 2K",
        ],
        buttonLabel: "Pilih Kredit L",
      },
    ],
    defaultTierId: "kredit-m",
    steps: [
      {
        number: "01",
        title: "Pilih paket kredit",
        description: "Tentukan jumlah kredit gambar yang kamu butuhkan.",
      },
      {
        number: "02",
        title: "Tulis prompt",
        description: "Jelaskan gambar yang ingin dibuat dan pilih modelnya.",
      },
      {
        number: "03",
        title: "Ambil hasilnya",
        description: "Unduh atau pakai gambar yang dihasilkan.",
      },
    ],
    faqs: [
      {
        question: "Format gambar apa yang dihasilkan?",
        answer:
          "Mendukung PNG, JPEG, dan WebP hingga resolusi 2048x2048px melalui URL CDN sementara maupun payload base64.",
      },
      {
        question: "Model gambar apa saja yang tersedia?",
        answer:
          "Tersedia GPT Image 1, Google Imagen 4, dan Flux 1.1 Pro Ultra dalam satu format endpoint OpenAI Images API.",
      },
      {
        question: "Bagaimana cara memakainya?",
        answer:
          "Cukup panggil endpoint /v1/images/generations menggunakan API key Mowel AI dengan parameter model dan prompt.",
      },
    ],
    ctaHeadline: "Siap mulai dengan Studio Gambar?",
  },
  "sprint-2-hari": {
    slug: "sprint-2-hari",
    name: "Sprint 2 Hari",
    shortDesc: "Kuota model unggulan untuk sesi kerja intens 48 jam.",
    accent: "#FDBA74",
    accentMuted: "rgba(253, 186, 116, 0.14)",
    accentGlow: "rgba(253, 186, 116, 0.16)",
    iconKey: "bolt",
    headlineLead: "Sesi intensif,",
    headlineAccent: "dua hari penuh.",
    subtitle:
      "Kuota model unggulan untuk sesi kerja intens selama 2 hari. Cocok untuk tenggat ketat atau lomba coding.",
    pills: ["2 hari", "Model unggulan"],
    summaryRows: [
      { label: "Durasi", value: "2 hari" },
      { label: "Model", value: "Claude Opus 4.5, Sonnet 4.5, GPT-5.2" },
      { label: "Jenis kuota", value: "Kuota sesi intensif" },
      { label: "Pembayaran", value: "QRIS, dalam Rupiah" },
    ],
    highlights: [
      {
        title: "Untuk tenggat ketat",
        description:
          "Ambil kuota besar dalam waktu singkat saat kamu benar-benar butuh.",
      },
      {
        title: "Model unggulan",
        description:
          "Pakai model terbaik untuk pekerjaan yang paling menantang.",
      },
      {
        title: "Hanya 2 hari",
        description:
          "Tanpa langganan, selesai begitu masa sesi berakhir.",
      },
    ],
    tiers: [
      {
        id: "sprint-standar",
        name: "SPRINT STANDAR",
        priceIdr: 99000,
        periodLabel: "2 hari",
        features: [
          "Durasi: 48 jam nonstop",
          "Kuota: 6 juta token premium",
          "Model: Claude Sonnet 4.5 & GPT-5.2",
        ],
        buttonLabel: "Pilih Sprint Standar",
      },
      {
        id: "sprint-plus",
        name: "SPRINT PLUS",
        priceIdr: 189000,
        periodLabel: "2 hari",
        recommended: true,
        features: [
          "Durasi: 48 jam nonstop",
          "Kuota: 15 juta token premium",
          "Model: Claude Opus 4.5, Sonnet 4.5 & GPT-5.2",
        ],
        buttonLabel: "Pilih Sprint Plus",
      },
    ],
    defaultTierId: "sprint-plus",
    steps: [
      {
        number: "01",
        title: "Pilih Sprint",
        description:
          "Pilih paket Standar atau Plus untuk sesi 2 harimu.",
      },
      {
        number: "02",
        title: "Bayar lewat QRIS",
        description: "Selesaikan pembayaran dalam Rupiah.",
      },
      {
        number: "03",
        title: "Mulai bekerja",
        description:
          "Pakai API key kamu dan kerjakan sampai tuntas.",
      },
    ],
    faqs: [
      {
        question: "Kapan sesi 2 hari dimulai?",
        answer:
          "Timer 48 jam dimulai saat aktivasi setelah pembayaran selesai, atau kamu bisa menunda aktivasi hingga maksimal 7 hari.",
      },
      {
        question: "Model apa yang tersedia?",
        answer:
          "Sprint Standar membuka akses Claude Sonnet 4.5, Gemini 3 Pro, dan GPT-5.2. Sprint Plus menambahkan akses penuh ke Claude Opus 4.5.",
      },
      {
        question: "Bisakah diperpanjang?",
        answer:
          "Kamu bisa membeli sesi Sprint baru kapan saja. Sisa waktu tidak otomatis diperpanjang agar tidak ada tagihan berulang.",
      },
    ],
    ctaHeadline: "Siap mulai dengan Sprint 2 Hari?",
  },
  "paket-weekend": {
    slug: "paket-weekend",
    name: "Paket Weekend",
    shortDesc: "Akses Claude & GPT asli khusus hari Sabtu dan Minggu.",
    accent: "#93C5FD",
    accentMuted: "rgba(147, 197, 253, 0.14)",
    accentGlow: "rgba(147, 197, 253, 0.16)",
    iconKey: "calendar",
    headlineLead: "Claude & GPT khusus",
    headlineAccent: "akhir pekan.",
    subtitle:
      "Akses Claude dan GPT asli khusus hari Sabtu–Minggu. Cocok untuk proyek sampingan di akhir pekan.",
    pills: ["Sabtu-Minggu", "Claude", "GPT"],
    summaryRows: [
      { label: "Hari aktif", value: "Sabtu dan Minggu" },
      { label: "Model", value: "Claude & GPT" },
      { label: "Perpanjangan", value: "Manual, tanpa auto-debit" },
      { label: "Pembayaran", value: "QRIS, dalam Rupiah" },
    ],
    highlights: [
      {
        title: "Khusus akhir pekan",
        description:
          "Bayar hanya untuk hari yang benar-benar kamu pakai.",
      },
      {
        title: "Claude dan GPT",
        description:
          "Dua keluarga model populer dalam satu paket.",
      },
      {
        title: "Cocok untuk proyek sampingan",
        description:
          "Garap ide di luar jam kerja tanpa langganan penuh.",
      },
    ],
    tiers: [
      {
        id: "weekend-ringan",
        name: "WEEKEND RINGAN",
        priceIdr: 89000,
        periodLabel: "per akhir pekan",
        features: [
          "Aktif: Sabtu 00.00 – Minggu 23.59 WIB",
          "Kuota: 4 juta token",
          "Model: Claude Sonnet 4.5 & GPT-5 Mini",
        ],
        buttonLabel: "Pilih Weekend Ringan",
      },
      {
        id: "weekend-penuh",
        name: "WEEKEND PENUH",
        priceIdr: 169000,
        periodLabel: "per akhir pekan",
        recommended: true,
        features: [
          "Aktif: Sabtu 00.00 – Minggu 23.59 WIB",
          "Kuota: 12 juta token",
          "Model: Claude Opus/Sonnet & GPT-5.2",
        ],
        buttonLabel: "Pilih Weekend Penuh",
      },
    ],
    defaultTierId: "weekend-penuh",
    steps: [
      {
        number: "01",
        title: "Pilih paket",
        description: "Pilih Weekend Ringan atau Penuh.",
      },
      {
        number: "02",
        title: "Bayar lewat QRIS",
        description: "Selesaikan pembayaran dalam Rupiah.",
      },
      {
        number: "03",
        title: "Pakai di akhir pekan",
        description: "Paket aktif setiap Sabtu dan Minggu.",
      },
    ],
    faqs: [
      {
        question: "Jam berapa paket mulai aktif?",
        answer:
          "Paket aktif mulai Sabtu pukul 00.00 WIB hingga Minggu pukul 23.59 WIB sesuai zona waktu Jakarta.",
      },
      {
        question: "Apakah paket diperpanjang otomatis?",
        answer:
          "Tidak. Semua pembayaran QRIS bersifat sekali bayar sehingga tidak pernah ada pemotongan saldo otomatis.",
      },
      {
        question: "Model apa saja yang termasuk?",
        answer:
          "Seluruh keluarga Claude (Opus 4.5, Sonnet 4.5, Haiku 4.5) dan OpenAI GPT (GPT-5.2, GPT-5 Mini) tersedia dalam satu API key.",
      },
    ],
    ctaHeadline: "Siap mulai dengan Paket Weekend?",
  },
  "jam-pakai": {
    slug: "jam-pakai",
    name: "Jam Pakai",
    shortDesc: "Bayar per jam dengan kontrol PLAY dan PAUSE.",
    accent: "#D8B4FE",
    accentMuted: "rgba(216, 180, 254, 0.14)",
    accentGlow: "rgba(216, 180, 254, 0.16)",
    iconKey: "clock",
    headlineLead: "Bayar per jam,",
    headlineAccent: "jeda kapan saja.",
    subtitle:
      "Beli jam pakai, tekan PLAY saat mulai bekerja, dan PAUSE saat istirahat. Jam hanya berjalan saat kamu menekan PLAY.",
    pills: ["PLAY", "PAUSE"],
    hasTimerWidget: true,
    summaryRows: [
      { label: "Satuan", value: "Jam pakai" },
      { label: "Kontrol", value: "PLAY dan PAUSE" },
      { label: "Saat PAUSE", value: "Jam tidak berkurang" },
      { label: "Pembayaran", value: "QRIS, dalam Rupiah" },
    ],
    highlights: [
      {
        title: "Jam berjalan saat dipakai",
        description:
          "Tekan PLAY ketika mulai bekerja dan jam mulai terhitung.",
      },
      {
        title: "Istirahat tanpa rugi",
        description:
          "Tekan PAUSE dan jam pakai kamu berhenti berkurang.",
      },
      {
        title: "Kontrol penuh",
        description:
          "Atur sendiri kapan jam berjalan, kapan berhenti.",
      },
    ],
    tiers: [
      {
        id: "5-jam",
        name: "PAKET 5 JAM",
        priceIdr: 65000,
        periodLabel: "sekali beli",
        features: [
          "Jam pakai: 5 jam aktif",
          "Berjalan saat PLAY",
          "Jeda kapan saja dengan PAUSE",
        ],
        buttonLabel: "Pilih Paket 5 jam",
      },
      {
        id: "10-jam",
        name: "PAKET 10 JAM",
        priceIdr: 115000,
        periodLabel: "sekali beli",
        recommended: true,
        features: [
          "Jam pakai: 10 jam aktif",
          "Berjalan saat PLAY",
          "Jeda kapan saja dengan PAUSE",
        ],
        buttonLabel: "Pilih Paket 10 jam",
      },
      {
        id: "20-jam",
        name: "PAKET 20 JAM",
        priceIdr: 199000,
        periodLabel: "sekali beli",
        features: [
          "Jam pakai: 20 jam aktif",
          "Berjalan saat PLAY",
          "Jeda kapan saja dengan PAUSE",
        ],
        buttonLabel: "Pilih Paket 20 jam",
      },
    ],
    defaultTierId: "10-jam",
    steps: [
      {
        number: "01",
        title: "Beli jam pakai",
        description: "Pilih paket jam sesuai ritme kerjamu.",
      },
      {
        number: "02",
        title: "Tekan PLAY",
        description: "Mulai bekerja dan jam pakai mulai berjalan.",
      },
      {
        number: "03",
        title: "Tekan PAUSE",
        description: "Istirahat, dan jam berhenti sampai kamu lanjut.",
      },
    ],
    faqs: [
      {
        question: "Apakah jam hangus kalau tidak dipakai?",
        answer:
          "Sisa jam pakai tetap tersimpan hingga 90 hari sejak pembelian selama masih dalam status PAUSE.",
      },
      {
        question: "Apa yang terjadi kalau lupa PAUSE?",
        answer:
          "Sistem memiliki opsi auto-pause otomatis jika tidak ada request API selama 30 menit berturut-turut.",
      },
      {
        question: "Bisakah beli lagi saat jam masih tersisa?",
        answer:
          "Bisa. Jam pakai baru otomatis ditambahkan ke total sisa waktumu.",
      },
    ],
    ctaHeadline: "Siap mulai dengan Jam Pakai?",
  },
};

export const PRODUCT_LIST: ProductDefinition[] = [
  PRODUCTS["coding-plan"],
  PRODUCTS["paket-token"],
  PRODUCTS["studio-gambar"],
  PRODUCTS["sprint-2-hari"],
  PRODUCTS["paket-weekend"],
  PRODUCTS["jam-pakai"],
];

export interface AIModelSpec {
  id: string;
  name: string;
  provider: "Anthropic" | "OpenAI" | "Google" | "DeepSeek" | "Qwen";
  badgeChar: string;
  badgeColor: string;
  contextWindow: string;
  maxOutput: string;
  inputs: string[];
  inputIdrPerMillion: number;
  outputIdrPerMillion: number;
}

export const AI_MODELS: AIModelSpec[] = [
  {
    id: "claude-opus-4-5",
    name: "Claude Opus 4.5",
    provider: "Anthropic",
    badgeChar: "A",
    badgeColor: "#C5F154",
    contextWindow: "200K",
    maxOutput: "64K",
    inputs: ["Teks", "Gambar", "Dokumen"],
    inputIdrPerMillion: 80000,
    outputIdrPerMillion: 400000,
  },
  {
    id: "claude-sonnet-4-5",
    name: "Claude Sonnet 4.5",
    provider: "Anthropic",
    badgeChar: "A",
    badgeColor: "#C5F154",
    contextWindow: "200K",
    maxOutput: "64K",
    inputs: ["Teks", "Gambar", "Dokumen"],
    inputIdrPerMillion: 48000,
    outputIdrPerMillion: 240000,
  },
  {
    id: "claude-haiku-4-5",
    name: "Claude Haiku 4.5",
    provider: "Anthropic",
    badgeChar: "A",
    badgeColor: "#C5F154",
    contextWindow: "200K",
    maxOutput: "32K",
    inputs: ["Teks", "Gambar", "Dokumen"],
    inputIdrPerMillion: 16000,
    outputIdrPerMillion: 80000,
  },
  {
    id: "openai/gpt-5-2",
    name: "GPT-5.2",
    provider: "OpenAI",
    badgeChar: "O",
    badgeColor: "#6EE7B7",
    contextWindow: "256K",
    maxOutput: "64K",
    inputs: ["Teks", "Gambar"],
    inputIdrPerMillion: 40000,
    outputIdrPerMillion: 160000,
  },
  {
    id: "google/gemini-3-pro",
    name: "Gemini 3 Pro",
    provider: "Google",
    badgeChar: "G",
    badgeColor: "#FDBA74",
    contextWindow: "1M",
    maxOutput: "64K",
    inputs: ["Teks", "Gambar", "Audio", "Video"],
    inputIdrPerMillion: 20000,
    outputIdrPerMillion: 120000,
  },
  {
    id: "deepseek/deepseek-v3-2",
    name: "DeepSeek V3.2",
    provider: "DeepSeek",
    badgeChar: "D",
    badgeColor: "#93C5FD",
    contextWindow: "128K",
    maxOutput: "32K",
    inputs: ["Teks"],
    inputIdrPerMillion: 4500,
    outputIdrPerMillion: 18000,
  },
];

export const CODE_PLAYGROUND_SNIPPETS: Record<
  "cURL" | "Python" | "JavaScript" | "PHP",
  string
> = {
  cURL: `curl https://api.mowel.ai/v1/chat/completions \\
  -H "Authorization: Bearer $MOWEL_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "claude-sonnet-4-5",
    "messages": [{"role": "user", "content": "Halo!"}]
  }'`,
  Python: `from openai import OpenAI

client = OpenAI(
    base_url="https://api.mowel.ai/v1",
    api_key="mowel_live_..."
)

res = client.chat.completions.create(
    model="claude-sonnet-4-5",
    messages=[{"role": "user", "content": "Halo!"}]
)
print(res.choices[0].message.content)`,
  JavaScript: `import OpenAI from "openai";

const client = new OpenAI({
  baseURL: "https://api.mowel.ai/v1",
  apiKey: process.env.MOWEL_API_KEY,
});

const res = await client.chat.completions.create({
  model: "claude-sonnet-4-5",
  messages: [{ role: "user", content: "Halo!" }],
});`,
  PHP: `$ch = curl_init("https://api.mowel.ai/v1/chat/completions");
curl_setopt($ch, CURLOPT_HTTPHEADER, [
  "Authorization: Bearer " . getenv("MOWEL_API_KEY"),
  "Content-Type: application/json",
]);
curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode([
  "model" => "claude-sonnet-4-5",
  "messages" => [["role" => "user", "content" => "Halo!"]]
]));`,
};

export const HELPER_AGENTS: {
  id: string;
  label: string;
  model: string;
  configPath: string;
}[] = [
  {
    id: "claude-code",
    label: "Claude Code",
    model: "claude-sonnet-4-5",
    configPath: "~/.claude/settings.json",
  },
  {
    id: "codex",
    label: "Codex",
    model: "openai/gpt-5-2",
    configPath: "~/.codex/config.toml",
  },
  {
    id: "opencode",
    label: "OpenCode",
    model: "claude-sonnet-4-5",
    configPath: "~/.config/opencode/config.json",
  },
  {
    id: "cline",
    label: "Cline",
    model: "deepseek/deepseek-v3-2",
    configPath: ".vscode/cline_mcp_settings.json",
  },
];

export const HOME_FAQS = [
  {
    question: "Apakah perlu kartu kredit?",
    answer:
      "Tidak perlu. Kamu bisa membuat akun gratis dengan saldo awal kosong, lalu mengisi saldo lewat QRIS dari aplikasi pembayaran atau mobile banking saat siap memakai.",
  },
  {
    question: "Bagaimana cara membayarnya?",
    answer:
      "Semua produk dan top-up saldo PAYG dibayar dalam Rupiah via QRIS (mendukung BCA, Mandiri, BRI, GoPay, OVO, DANA, dan ShopeePay) dengan konfirmasi instan.",
  },
  {
    question: "Apakah saldo PAYG bisa hangus?",
    answer:
      "Tidak pernah hangus. Saldo PAYG tetap tersimpan di akunmu dan hanya berkurang sesuai token input dan output yang benar-benar terpakai.",
  },
  {
    question: "Bisa dipakai di coding agent?",
    answer:
      "Bisa. Mowel AI menyediakan format API kompatibel OpenAI & Anthropic serta CLI npx @mowel/helper untuk langsung menghubungkan Claude Code, Codex, OpenCode, dan Cline.",
  },
];

export const DEPOSIT_FAQS = [
  {
    question: "Apakah perlu kartu kredit?",
    answer: "Tidak perlu. Isi saldo lewat QRIS dari aplikasi pembayaran yang mendukungnya.",
  },
  {
    question: "Berapa lama saldo masuk?",
    answer:
      "Saldo PAYG masuk otomatis dalam hitungan detik setelah pembayaran QRIS terkonfirmasi.",
  },
  {
    question: "Berapa nominal minimum deposit?",
    answer:
      "Minimal deposit adalah Rp 20.000 dengan biaya layanan QRIS Rp 0 (gratis).",
  },
];
