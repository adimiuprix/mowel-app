"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCheck,
  faCode,
  faCopy,
  faGaugeHigh,
  faMagnifyingGlass,
  faTerminal,
  faUsers,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FaqAccordion from "@/components/FaqAccordion";
import { useMowel } from "@/context/MowelContext";
import {
  AI_MODELS,
  CODE_PLAYGROUND_SNIPPETS,
  formatCurrency,
  HELPER_AGENTS,
  HOME_FAQS,
  PRODUCTS,
} from "@/lib/mowel-data";

type CodeLang = keyof typeof CODE_PLAYGROUND_SNIPPETS;

const PROVIDERS_TICKER = [
  { name: "OpenAI", dotColor: "#6EE7B7" },
  { name: "Google", dotColor: "#FDBA74" },
  { name: "DeepSeek", dotColor: "#60A5FA" },
  { name: "Qwen", dotColor: "#FB9274" },
  { name: "Anthropic", dotColor: "#C5F154" },
];

export default function HomePage() {
  const { currency, balanceIdr } = useMowel();

  const [codeLang, setCodeLang] = useState<CodeLang>("cURL");
  const [selectedCodingTier, setSelectedCodingTier] = useState<
    "basic" | "pro" | "max"
  >("pro");
  const [selectedAgentId, setSelectedAgentId] = useState<string>("claude-code");
  const [modelSearch, setModelSearch] = useState("");
  const [providerFilter, setProviderFilter] = useState<string>("Semua");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const codingPlan = PRODUCTS["coding-plan"];

  const selectedAgent =
    HELPER_AGENTS.find((a) => a.id === selectedAgentId) ?? HELPER_AGENTS[0];

  const helperTerminalText = `$ npx @mowel/helper\n? Pilih coding agent › ${selectedAgent.label}\n? Pilih model › ${selectedAgent.model}\n? Masukkan API key › ••••••••••••\n✓ Konfigurasi ditulis ke ${selectedAgent.configPath}`;

  const filteredModels = useMemo(() => {
    const q = modelSearch.trim().toLowerCase();
    return AI_MODELS.filter((m) => {
      const matchesProvider =
        providerFilter === "Semua" || m.provider === providerFilter;
      const matchesQuery =
        q.length === 0 ||
        m.name.toLowerCase().includes(q) ||
        m.id.toLowerCase().includes(q) ||
        m.provider.toLowerCase().includes(q);
      return matchesProvider && matchesQuery;
    });
  }, [modelSearch, providerFilter]);

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === key ? null : cur));
      }, 1600);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D09] text-[#F4F7EF]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Split */}
        <section className="relative overflow-hidden border-b border-white/[0.06] mowel-grid-bg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/4 w-[680px] h-[520px] rounded-full blur-[140px] opacity-35"
            style={{ background: "rgba(110, 231, 183, 0.2)" }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0 left-0 w-[440px] h-[360px] rounded-full blur-[130px] opacity-25"
            style={{ background: "rgba(197, 241, 84, 0.16)" }}
          />

          <div className="relative max-w-6xl mx-auto px-6 py-16 md:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-6">
              <div className="inline-flex items-center gap-2.5 px-3 py-1 rounded-full border border-white/10 bg-[#121510]/90 text-xs">
                <span className="px-2 py-0.5 rounded-full bg-[#C5F154] text-[#0B0D09] font-bold text-[10px]">
                  Baru
                </span>
                <span className="text-[#C6CEC0]">
                  API AI. Bayar pakai Rupiah.
                </span>
              </div>

              <h1 className="text-[clamp(2.5rem,4.6vw,3.85rem)] font-extrabold tracking-tight leading-[1.04] text-white text-balance">
                Pilih model. Sambungkan. Mulai{" "}
                <span className="text-[#6EE7B7]">membangun.</span>
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#9FA696] max-w-lg">
                Pakai Claude, GPT, Gemini, dan model lain di aplikasi atau coding
                agent kamu lewat satu API. Pilih Coding Plan atau isi saldo
                PAYG lewat QRIS.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/signup"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors whitespace-nowrap"
                >
                  <span>Buat akun</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                </Link>
                <Link
                  href="/model-harga"
                  className="inline-flex items-center justify-center px-5 py-2.5 text-[13px] font-medium rounded-full border border-white/12 bg-[#121510] text-white hover:border-white/25 transition-colors whitespace-nowrap"
                >
                  Lihat semua model
                </Link>
              </div>

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-2 text-xs text-[#9FA696]">
                <span className="inline-flex items-center gap-1.5">
                  <FontAwesomeIcon
                    icon={faCheck}
                    className="w-3 h-3 text-[#6EE7B7]"
                  />
                  Tanpa kartu kredit
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FontAwesomeIcon
                    icon={faCheck}
                    className="w-3 h-3 text-[#6EE7B7]"
                  />
                  Saldo awal kosong
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <FontAwesomeIcon
                    icon={faCheck}
                    className="w-3 h-3 text-[#6EE7B7]"
                  />
                  Format API OpenAI
                </span>
              </div>
            </div>

            {/* Right Interactive API Playground */}
            <div className="lg:col-span-6 relative">
              <div className="flex justify-end mb-2.5">
                <span className="px-2.5 py-0.5 rounded-md border border-[#6EE7B7]/30 bg-[#121C16] text-[10px] font-bold tracking-wider text-[#6EE7B7]">
                  QRIS
                </span>
              </div>

              <div className="rounded-2xl border border-white/10 bg-[#0D100B]/95 shadow-2xl shadow-black/70 overflow-hidden">
                {/* Window Chrome */}
                <div className="px-4 py-3 border-b border-white/[0.06] flex items-center justify-between bg-[#121510]">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                      <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                      <span className="w-2.5 h-2.5 rounded-full bg-white/15" />
                    </div>
                    <span className="font-mono text-[11px] text-[#8E9585]">
                      api.mowel.ai/v1
                    </span>
                  </div>

                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#192412] border border-[#C5F154]/25 text-[10px] font-semibold text-[#C5F154]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C5F154]" />
                    Aktif
                  </span>
                </div>

                {/* Language Tabs */}
                <div className="px-4 pt-3 pb-2 border-b border-white/[0.05] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    {(
                      ["cURL", "Python", "JavaScript", "PHP"] as CodeLang[]
                    ).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => setCodeLang(lang)}
                        className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                          codeLang === lang
                            ? "bg-white/10 text-white"
                            : "text-[#6E7566] hover:text-[#D8DFD0]"
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      copyValue("hero-code", CODE_PLAYGROUND_SNIPPETS[codeLang])
                    }
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-white/10 bg-[#141711] text-[11px] text-[#9FA696] hover:text-white cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={copiedId === "hero-code" ? faCheck : faCopy}
                      className="w-3 h-3"
                    />
                    <span>{copiedId === "hero-code" ? "Disalin" : "Salin"}</span>
                  </button>
                </div>

                {/* Code Block */}
                <pre className="p-5 font-mono text-[11px] sm:text-xs leading-relaxed text-[#E4EAD9] overflow-x-auto min-h-[188px]">
                  <code>{CODE_PLAYGROUND_SNIPPETS[codeLang]}</code>
                </pre>

                {/* Stream Output Footer */}
                <div className="px-5 py-3.5 border-t border-white/[0.06] bg-[#090B08] space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#6E7566]">
                    <span>200 OK · stream</span>
                    <span className="px-2 py-0.5 rounded bg-[#231910] border border-[#FDBA74]/25 text-[#FDBA74] font-sans font-semibold">
                      Rupiah
                    </span>
                  </div>
                  <p className="font-mono text-xs text-[#6EE7B7]">
                    &gt; Halo! Ada yang bisa dibantu?
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Provider Ticker Strip */}
        <section className="border-b border-white/[0.06] bg-[#0B0D09] py-4 overflow-hidden">
          <div className="mowel-marquee-track">
            {[...PROVIDERS_TICKER, ...PROVIDERS_TICKER, ...PROVIDERS_TICKER].map(
              (provider, i) => (
                <div
                  key={`${provider.name}-${i}`}
                  className="inline-flex items-center gap-3 px-8 text-base sm:text-lg font-bold tracking-tight text-[#8E9585]"
                >
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: provider.dotColor }}
                  />
                  <span>{provider.name}</span>
                </div>
              )
            )}
          </div>
        </section>

        {/* Pilihan Buat Kamu — Coding Plan */}
        <section id="pilih-paket" className="max-w-6xl mx-auto px-6 py-20 scroll-mt-20">
          <div className="max-w-xl mb-10">
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
              <span className="w-6 h-px bg-[#C5F154]" />
              <span>Pilihan Buat Kamu</span>
            </div>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Sering pakai AI buat coding? Coba Coding Plan.
            </h2>
            <p className="mt-2.5 text-sm text-[#9FA696]">
              Satu langganan untuk kebutuhan coding harian. Ada juga bonus
              referral dan kuota harian yang bisa kamu cek.
            </p>
          </div>

          {/* 3 Feature Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-white/[0.07] bg-[#121510] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="w-9 h-9 rounded-xl border border-white/[0.08] bg-[#C5F154]/10 flex items-center justify-center">
                  <FontAwesomeIcon
                    icon={faCode}
                    className="w-4 h-4 text-[#C5F154]"
                  />
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Basic, Pro &amp; MAX Coding Plan
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#8E9585]">
                    Tiap paket punya jatah pemakaian per 5 jam, minggu, dan
                    bulan. Sisa jatah bisa kamu cek di dashboard.
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  {["5 jam", "7 hari", "30 hari"].map((tag) => (
                    <span
                      key={tag}
                      className="px-2.5 py-1 rounded-md border border-white/[0.08] bg-[#0B0D09] text-[11px] text-[#C6CEC0]"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <Link
                href="#pilih-paket"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5F154] hover:underline"
              >
                <span>Lihat Coding Plan</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#121510] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="w-9 h-9 rounded-xl border border-white/[0.08] bg-[#6EE7B7]/10 flex items-center justify-center">
                  <FontAwesomeIcon
                    icon={faUsers}
                    className="w-4 h-4 text-[#6EE7B7]"
                  />
                </span>
                <div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold tabular-nums text-white">
                      5%
                    </span>
                    <span className="text-xs text-[#6E7566]">komisi</span>
                  </div>
                  <h3 className="mt-1 text-base font-bold text-white">
                    Program referral
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#8E9585]">
                    Ajak teman pakai Mowel AI. Kamu dapat komisi dari deposit dan
                    pembelian plan mereka.
                  </p>
                </div>
              </div>
              <Link
                href="/signup"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7B7] hover:underline"
              >
                <span>Lihat program referral</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#121510] p-6 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <span className="w-9 h-9 rounded-xl border border-white/[0.08] bg-[#FDBA74]/10 flex items-center justify-center">
                  <FontAwesomeIcon
                    icon={faGaugeHigh}
                    className="w-4 h-4 text-[#FDBA74]"
                  />
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">
                    Kuota harian bersama
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#8E9585]">
                    Pakai kuota bersama tanpa memotong saldo. Berlaku selama
                    kuota harian masih ada.
                  </p>
                </div>
              </div>
              <Link
                href="/user/credits"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDBA74] hover:underline"
              >
                <span>Buka kuota harian</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
            </div>
          </div>

          {/* Interactive 3-Tier Quota Comparison Bars */}
          <div className="mt-8">
            <p className="text-xs text-[#6E7566] mb-3">
              Pilih tingkatan untuk melihat perbandingan jatah
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {codingPlan.tiers.map((tier, idx) => {
                const isSelected = selectedCodingTier === tier.id;
                const barWidth = idx === 0 ? "32%" : idx === 1 ? "64%" : "94%";
                const barColor =
                  idx === 0 ? "#6EE7B7" : idx === 1 ? "#C5F154" : "#FDBA74";
                return (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() =>
                      setSelectedCodingTier(tier.id as "basic" | "pro" | "max")
                    }
                    className={`text-left rounded-2xl border p-5 transition-colors cursor-pointer ${
                      isSelected
                        ? "border-[#C5F154] bg-[#141811]"
                        : "border-white/[0.07] bg-[#121510] hover:border-white/20"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold tracking-wider text-[#8E9585] uppercase">
                        {tier.name}
                      </span>
                      {isSelected && (
                        <span className="text-[10px] font-semibold text-[#C5F154]">
                          Dipilih
                        </span>
                      )}
                    </div>
                    <p className="mt-2 text-2xl font-extrabold tabular-nums text-white">
                      {formatCurrency(tier.priceIdr, currency)}
                    </p>
                    <p className="text-[11px] text-[#6E7566]">per bulan</p>

                    <div className="mt-4 space-y-2 text-[11px] text-[#8E9585]">
                      {["5 jam", "Minggu", "Bulan"].map((period) => (
                        <div
                          key={period}
                          className="grid grid-cols-12 items-center gap-2"
                        >
                          <span className="col-span-3">{period}</span>
                          <div className="col-span-9 h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
                            <div
                              className="h-full rounded-full transition-all duration-300"
                              style={{
                                width: barWidth,
                                backgroundColor: barColor,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        {/* Mowel Helper Section */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
                <span className="w-6 h-px bg-[#C5F154]" />
                <span>Mowel Helper</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Sambungkan coding agent kamu.
              </h2>
              <p className="text-sm leading-relaxed text-[#9FA696]">
                Jalankan helper di terminal untuk menyiapkan agent favoritmu.
                Pilih agent dan modelnya, lalu masukkan API key.
              </p>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {HELPER_AGENTS.map((agent) => {
                  const active = agent.id === selectedAgent.id;
                  return (
                    <button
                      key={agent.id}
                      type="button"
                      onClick={() => setSelectedAgentId(agent.id)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        active
                          ? "bg-[#C5F154] text-[#0B0D09]"
                          : "border border-white/10 bg-[#121510] text-[#D8DFD0] hover:border-white/25"
                      }`}
                    >
                      {agent.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7">
              <div className="rounded-2xl border border-white/10 bg-[#0D100B] overflow-hidden">
                <div className="px-4 py-3 border-b border-white/[0.06] bg-[#121510] flex items-center justify-between">
                  <div className="inline-flex items-center gap-2 text-xs text-[#8E9585]">
                    <FontAwesomeIcon icon={faTerminal} className="w-3 h-3" />
                    <span>Terminal</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => copyValue("helper-cmd", "npx @mowel/helper")}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border border-white/10 bg-[#181C14] text-[11px] text-[#D8DFD0] hover:text-white cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={copiedId === "helper-cmd" ? faCheck : faCopy}
                      className="w-3 h-3"
                    />
                    <span>
                      {copiedId === "helper-cmd" ? "Disalin" : "Salin"}
                    </span>
                  </button>
                </div>

                <pre className="p-5 font-mono text-xs leading-relaxed overflow-x-auto">
                  <code className="block text-[#E4EAD9]">
                    <span className="text-[#6EE7B7]">$</span> npx @mowel/helper
                    {"\n"}
                    <span className="text-[#8E9585]">? Pilih coding agent ›</span>{" "}
                    <span className="text-white font-semibold">
                      {selectedAgent.label}
                    </span>
                    {"\n"}
                    <span className="text-[#8E9585]">? Pilih model ›</span>{" "}
                    <span className="text-white font-semibold">
                      {selectedAgent.model}
                    </span>
                    {"\n"}
                    <span className="text-[#8E9585]">? Masukkan API key ›</span>{" "}
                    <span>••••••••••••</span>
                    {"\n"}
                    <span className="text-[#C5F154]">
                      ✓ Konfigurasi ditulis ke {selectedAgent.configPath}
                    </span>
                  </code>
                </pre>
                <span className="sr-only">{helperTerminalText}</span>
              </div>
            </div>
          </div>
        </section>

        {/* Katalog Model */}
        <section className="max-w-6xl mx-auto px-6 py-20">
          <div className="mb-8">
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
              <span className="w-6 h-px bg-[#C5F154]" />
              <span>Katalog Model</span>
            </div>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Cek modelnya. Lihat spesifikasinya.
            </h2>
            <p className="mt-2 text-sm text-[#9FA696]">
              Bandingkan context window, jenis input, dan tarif tiap model.
            </p>
          </div>

          {/* Search & Provider Filter Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
            <div className="relative flex-1 max-w-md">
              <FontAwesomeIcon
                icon={faMagnifyingGlass}
                className="w-3.5 h-3.5 text-[#6E7566] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              />
              <input
                type="text"
                value={modelSearch}
                onChange={(e) => setModelSearch(e.target.value)}
                placeholder="Cari model atau ID"
                aria-label="Cari model atau ID"
                className="w-full h-10 pl-9 pr-8 rounded-full border border-white/10 bg-[#121510] text-xs text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
              />
              {modelSearch && (
                <button
                  type="button"
                  onClick={() => setModelSearch("")}
                  aria-label="Hapus pencarian"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E7566] hover:text-white"
                >
                  <FontAwesomeIcon icon={faXmark} className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {["Semua", "Anthropic", "OpenAI", "Google", "DeepSeek"].map(
                (prov) => (
                  <button
                    key={prov}
                    type="button"
                    onClick={() => setProviderFilter(prov)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      providerFilter === prov
                        ? "bg-[#C5F154] text-[#0B0D09] font-semibold"
                        : "border border-white/10 bg-[#121510] text-[#9FA696] hover:text-white"
                    }`}
                  >
                    {prov}
                  </button>
                )
              )}
            </div>
          </div>

          <p className="text-xs text-[#6E7566] mb-5 tabular-nums">
            {filteredModels.length} dari {AI_MODELS.length} model
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredModels.map((model) => (
              <div
                key={model.id}
                className="rounded-2xl border border-white/[0.07] bg-[#121510] p-5 space-y-4 hover:border-white/15 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-xs font-extrabold text-[#0B0D09] shrink-0"
                    style={{ backgroundColor: model.badgeColor }}
                  >
                    {model.badgeChar}
                  </span>
                  <div className="min-w-0">
                    <p className="text-[10px] font-medium text-[#6E7566]">
                      {model.provider}
                    </p>
                    <h3 className="text-sm font-bold text-white truncate">
                      {model.name}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-white/[0.06] bg-[#0B0D09]">
                  <span
                    className="font-mono text-[11px] truncate"
                    style={{ color: model.badgeColor }}
                  >
                    {model.id}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyValue(`model-${model.id}`, model.id)}
                    className="px-2 py-0.5 rounded border border-white/10 bg-[#141711] text-[10px] font-medium text-[#D8DFD0] hover:text-white shrink-0 cursor-pointer"
                  >
                    {copiedId === `model-${model.id}` ? "Disalin" : "Salin"}
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <p className="text-[11px] text-[#6E7566]">Context window</p>
                    <p className="mt-0.5 font-bold tabular-nums text-white">
                      {model.contextWindow} token
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-[#6E7566]">
                      Output maksimum
                    </p>
                    <p className="mt-0.5 font-bold tabular-nums text-white">
                      {model.maxOutput} token
                    </p>
                  </div>
                </div>

                <div className="pt-1 border-t border-white/[0.06]">
                  <p className="text-[10px] font-semibold tracking-wider text-[#6E7566] uppercase mb-2">
                    Jenis Input
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {model.inputs.map((inp) => (
                      <span
                        key={inp}
                        className="px-2 py-0.5 rounded border border-white/[0.08] bg-[#0D100B] text-[10px] text-[#C6CEC0]"
                      >
                        {inp}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-7">
            <Link
              href="/model-harga"
              className="inline-flex items-center gap-2 text-xs font-semibold text-[#C5F154] hover:underline"
            >
              <span>Lihat harga lengkap</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
            </Link>
          </div>
        </section>

        {/* Mulai Pakai Mowel AI — 3 Steps */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="mb-10">
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
              <span className="w-6 h-px bg-[#C5F154]" />
              <span>Mulai Pakai Mowel AI</span>
            </div>
            <h2 className="mt-3 text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Buat key. Isi saldo. Kirim request.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                num: "01",
                color: "#C5F154",
                title: "Buat API key",
                desc: "Buat key di dashboard, lalu pilih ID model dari katalog. Model yang bisa dipakai mengikuti plan atau saldo kamu.",
              },
              {
                num: "02",
                color: "#6EE7B7",
                title: "Isi saldo lewat QRIS",
                desc: "Di PAYG, kamu bayar sesuai token input dan output yang terpakai. Cek harga modelnya sebelum kirim request.",
              },
              {
                num: "03",
                color: "#FDBA74",
                title: "Sambungkan aplikasi",
                desc: "Pakai SDK OpenAI! Isi base URL, API key, dan ID model. Contoh request ada di dokumentasi.",
              },
            ].map((step) => (
              <div
                key={step.num}
                className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121510] p-6 space-y-5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 right-5 text-6xl font-extrabold tracking-tighter text-white/[0.04] select-none"
                >
                  {step.num}
                </span>
                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-extrabold text-[#0B0D09]"
                  style={{ backgroundColor: step.color }}
                >
                  {step.num}
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#8E9585]">
                    {step.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Pay As You Go Section */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
                <span className="w-6 h-px bg-[#6EE7B7]" />
                <span>Pay As You Go</span>
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Isi saldo. Bayar per token.
              </h2>
              <p className="text-sm leading-relaxed text-[#9FA696] max-w-md">
                Saldo PAYG tidak hangus. Kamu hanya membayar token yang
                terpakai, sesuai harga input dan output tiap model.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href="/user/credits"
                  className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors"
                >
                  Isi saldo PAYG
                </Link>
                <Link
                  href="#pilih-paket"
                  className="inline-flex items-center justify-center px-5 py-2.5 text-xs font-medium rounded-full border border-white/12 bg-[#121510] text-white hover:border-white/25 transition-colors"
                >
                  Bandingkan Coding Plan
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl border border-white/10 bg-[#121510] p-6 space-y-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#8E9585]">Saldo PAYG</span>
                  <span className="px-2.5 py-0.5 rounded bg-[#121C16] border border-[#6EE7B7]/30 text-[10px] font-bold text-[#6EE7B7]">
                    QRIS
                  </span>
                </div>

                <p className="text-3xl font-extrabold tabular-nums text-white">
                  {formatCurrency(balanceIdr, currency)}
                </p>

                <div className="h-1.5 rounded-full bg-white/[0.06] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C5F154] transition-all duration-300"
                    style={{
                      width: balanceIdr > 0 ? "68%" : "12%",
                    }}
                  />
                </div>

                <div className="space-y-2 text-xs pt-1">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E9585]">
                      Input / 1 juta token (mulai dari)
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-white">
                      {formatCurrency(4500, currency)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E9585]">
                      Output / 1 juta token (mulai dari)
                    </span>
                    <span className="font-mono font-semibold tabular-nums text-white">
                      {formatCurrency(18000, currency)}
                    </span>
                  </div>
                </div>

                <Link
                  href="/model-harga"
                  className="block rounded-xl border border-white/[0.07] bg-[#0B0D09] p-4 hover:border-white/20 transition-colors"
                >
                  <p className="text-xs font-bold text-white">
                    Cek harga modelnya dulu.
                  </p>
                  <p className="mt-1 text-[11px] text-[#8E9585]">
                    Lihat harga input dan output tiap model per 1 juta token.
                  </p>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-3xl mx-auto px-6 py-16">
          <div className="mb-8">
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
              <span className="w-6 h-px bg-[#C5F154]" />
              <span>Pertanyaan Umum</span>
            </div>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white">
              Masih ragu? Cek dulu di sini.
            </h2>
          </div>

          <FaqAccordion items={HOME_FAQS} />
        </section>

        {/* Bottom CTA */}
        <section className="relative overflow-hidden border-t border-white/[0.06]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-[460px] h-[220px] rounded-full blur-[130px] opacity-25"
            style={{ background: "rgba(197, 241, 84, 0.25)" }}
          />
          <div className="relative max-w-3xl mx-auto px-6 py-24 text-center space-y-5">
            <p className="text-[11px] font-semibold tracking-[0.16em] text-[#8E9585] uppercase">
              Mulai Pakai Mowel AI
            </p>
            <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-[1.08] text-white text-balance">
              Buat akun dulu. Coba{" "}
              <span className="text-[#6EE7B7]">request pertamamu.</span>
            </h2>
            <p className="text-sm text-[#8E9585] max-w-md mx-auto">
              Pilih Coding Plan atau isi saldo PAYG. Setelah itu, ikuti panduan
              untuk mulai di aplikasi atau coding agent kamu.
            </p>
            <div className="pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-3 text-[13px] font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors"
              >
                <span>Buat akun gratis</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
