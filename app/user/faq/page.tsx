"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faHeadset,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import FaqAccordion, { type FaqItem } from "@/components/FaqAccordion";

const USER_FAQ_ITEMS: FaqItem[] = [
  {
    question: "Apa itu Mowel AI?",
    answer:
      "Mowel AI adalah platform AI API aggregator yang menyediakan akses ke berbagai model kecerdasan buatan terbaik dari berbagai provider, seperti OpenAI, Anthropic, DeepSeek, Qwen, Gemini, dan lainnya melalui satu API Key. Dengan Mowel AI, Anda dapat mengintegrasikan berbagai model AI melalui satu platform yang praktis dan efisien.",
  },
  {
    question: "Bagaimana cara mendaftar dan mendapatkan API Key?",
    answer:
      "Anda dapat membuat akun melalui halaman pendaftaran Mowel AI. Setelah akun berhasil dibuat dan paket layanan diaktifkan, Anda dapat memperoleh API Key melalui dashboard. API Key tersebut dapat digunakan untuk mengakses berbagai model AI yang tersedia di Mowel AI.",
  },
  {
    question: "Apakah Mowel AI kompatibel dengan OpenAI API?",
    answer:
      "Ya! Mowel AI dirancang agar kompatibel dengan format OpenAI API. Anda dapat menggunakan library OpenAI resmi, LangChain, maupun tools lain yang mendukung OpenAI API. Cukup sesuaikan Base URL dan API Key dengan konfigurasi Mowel AI.",
  },
  {
    question: "Berapa lama masa aktif API Key?",
    answer:
      "Masa aktif API Key mengikuti ketentuan paket layanan yang Anda gunakan. Anda dapat memeriksa informasi masa aktif, sisa kuota, dan status API Key melalui dashboard Mowel AI.",
  },
  {
    question: "Bagaimana cara melakukan top up kuota?",
    answer:
      "Login ke dashboard Mowel AI, buka menu Top Up, kemudian pilih paket kuota yang tersedia. Selesaikan pembayaran menggunakan metode pembayaran yang disediakan. Setelah pembayaran berhasil diverifikasi, kuota akan ditambahkan secara otomatis ke akun Anda.",
  },
  {
    question: "Apakah Mowel AI menyediakan free trial?",
    answer:
      "Ketersediaan akses gratis maupun paket percobaan mengikuti kebijakan layanan Mowel AI. Silakan periksa halaman paket atau dashboard untuk mengetahui pilihan layanan yang tersedia.",
  },
  {
    question: "Apa itu token dan bagaimana cara kerjanya?",
    answer:
      "Token adalah unit teks yang digunakan oleh model AI untuk memproses informasi. Setiap permintaan API dapat menggunakan token untuk input (prompt) maupun output (completion). Total penggunaan token merupakan akumulasi token input dan output. Jumlah token yang digunakan bergantung pada model dan konten yang diproses.",
  },
  {
    question: "Mengapa saya mendapatkan error 401?",
    answer:
      "Error 401 menunjukkan bahwa autentikasi API gagal. Hal ini dapat terjadi karena API Key tidak valid, salah konfigurasi, atau sudah tidak aktif. Pastikan Anda menggunakan API Key yang benar dengan format Authorization: Bearer YOUR_API_KEY atau format autentikasi lain yang didukung Mowel AI.",
  },
  {
    question: "Mengapa saya mendapatkan error 402?",
    answer:
      "Error 402 menunjukkan bahwa akun Anda tidak memiliki kuota atau saldo yang mencukupi untuk memproses permintaan API. Silakan periksa sisa kuota melalui dashboard Mowel AI dan lakukan top up apabila diperlukan.",
  },
  {
    question: "Mengapa saya mendapatkan error 429?",
    answer:
      "Error 429 menunjukkan bahwa permintaan API Anda telah melampaui batas penggunaan atau rate limit yang berlaku. Kurangi frekuensi permintaan, gunakan mekanisme retry dengan exponential backoff, dan periksa ketentuan rate limit pada layanan Mowel AI.",
  },
  {
    question: "Apakah Mowel AI mendukung streaming (SSE)?",
    answer:
      "Mowel AI mendukung integrasi streaming apabila tersedia pada endpoint dan model yang digunakan. Untuk mengaktifkannya, gunakan parameter stream: true pada request body sesuai dokumentasi API.",
  },
  {
    question: "Apakah data dan privasi saya aman?",
    answer:
      "Mowel AI mengutamakan keamanan dan privasi pengguna. Pengelolaan API Key, informasi akun, dan data penggunaan dilakukan sesuai kebijakan privasi layanan. Silakan membaca Privacy Policy Mowel AI untuk mengetahui secara lengkap bagaimana data Anda dikumpulkan, digunakan, dan dilindungi.",
  },
  {
    question: "Bagaimana cara menjadi reseller atau mendapatkan referral?",
    answer:
      "Jika program reseller atau referral tersedia, Anda dapat mengaksesnya melalui dashboard Mowel AI. Gunakan kode atau tautan referral untuk mengundang pengguna baru dan memperoleh keuntungan sesuai ketentuan program yang berlaku.",
  },
  {
    question: "Model AI apa saja yang tersedia di Mowel AI?",
    answer:
      "Mowel AI menyediakan akses ke berbagai model kecerdasan buatan dari provider terkemuka, termasuk GPT, Claude, DeepSeek, Qwen, Gemini, GLM, dan berbagai model lainnya. Daftar model yang tersedia dapat dilihat melalui halaman Models atau dokumentasi API Mowel AI.",
  },
  {
    question: "Metode pembayaran apa saja yang tersedia?",
    answer:
      "Mowel AI menyediakan metode pembayaran sesuai opsi yang tersedia pada halaman Top Up. Anda dapat melihat pilihan pembayaran, nominal, dan instruksi transaksi sebelum menyelesaikan pembelian kuota.",
  },
];

export default function UserFaqPage() {
  return (
    <UserShell
      pageTitle="FAQ"
      pageSubtitle="Pertanyaan yang sering diajukan seputar platform, API Key, kuota, kode error, dan model AI di Mowel AI."
    >
      <div className="space-y-6">
        {/* FAQ Accordion Card */}
        <section className="rounded-2xl border border-white/[0.08] bg-[#121510] px-5 sm:px-7 py-2">
          <FaqAccordion items={USER_FAQ_ITEMS} />
        </section>

        {/* Contact Admin Banner */}
        <section className="rounded-2xl border border-[#C5F154]/25 bg-[#121510] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
          <div className="flex items-start gap-4">
            <span className="w-10 h-10 rounded-xl bg-[#C5F154]/15 border border-[#C5F154]/30 flex items-center justify-center text-[#C5F154] shrink-0">
              <FontAwesomeIcon icon={faHeadset} className="w-4 h-4" />
            </span>
            <div className="space-y-1">
              <h2 className="text-sm sm:text-base font-bold text-white">
                Masih bingung atau butuh bantuan lebih lanjut?
              </h2>
              <p className="text-xs text-[#8E9585] leading-relaxed">
                Hubungi admin Mowel AI melalui email di{" "}
                <span className="text-[#D8DFD0] font-mono">halo@mowel.ai</span>{" "}
                (Senin–Minggu, 08.00–22.00 WIB).
              </p>
            </div>
          </div>

          <a
            href="mailto:halo@mowel.ai?subject=Bantuan%20Mowel%20AI"
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-bold hover:bg-[#d3f774] transition-colors shrink-0"
          >
            <FontAwesomeIcon icon={faEnvelope} className="w-3.5 h-3.5" />
            <span>Kontak Admin</span>
          </a>
        </section>
      </div>
    </UserShell>
  );
}
