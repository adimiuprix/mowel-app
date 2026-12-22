"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBolt,
  faCalendarWeek,
  faCheck,
  faClock,
  faCode,
  faCube,
  faImage,
  faPause,
  faPlay,
} from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FaqAccordion from "@/components/FaqAccordion";
import { useMowel } from "@/context/MowelContext";
import {
  formatCurrency,
  type ProductDefinition,
} from "@/lib/mowel-data";

function renderProductIcon(
  iconKey: ProductDefinition["iconKey"],
  color: string,
  sizeClass = "w-3.5 h-3.5"
) {
  const iconMap = {
    code: faCode,
    cube: faCube,
    image: faImage,
    bolt: faBolt,
    calendar: faCalendarWeek,
    clock: faClock,
  };
  return (
    <FontAwesomeIcon
      icon={iconMap[iconKey]}
      className={sizeClass}
      style={{ color }}
    />
  );
}

function formatTimer(totalSeconds: number): string {
  const hrs = Math.floor(totalSeconds / 3600);
  const mins = Math.floor((totalSeconds % 3600) / 60);
  const secs = totalSeconds % 60;
  return `[${String(hrs).padStart(2, "0")}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}]`;
}

export default function ProductPageTemplate({
  product,
}: {
  product: ProductDefinition;
}) {
  const { currency } = useMowel();
  const [selectedTierId, setSelectedTierId] = useState<string>(
    product.defaultTierId
  );

  // Interactive PLAY / PAUSE countdown timer for Jam Pakai
  const [timerRunning, setTimerRunning] = useState(false);
  const [remainingSeconds, setRemainingSeconds] = useState(10 * 3600);

  useEffect(() => {
    if (!product.hasTimerWidget || !timerRunning) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(interval);
  }, [product.hasTimerWidget, timerRunning]);

  const selectedTier =
    product.tiers.find((t) => t.id === selectedTierId) ?? product.tiers[0];

  const isTwoTiers = product.tiers.length === 2;

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D09] text-[#F4F7EF]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Section with Grid & Radial Product Glow */}
        <section className="relative overflow-hidden border-b border-white/[0.06] mowel-grid-bg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 w-[620px] h-[520px] rounded-full blur-[130px] opacity-40"
            style={{ background: product.accentGlow }}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 -left-24 w-[420px] h-[420px] rounded-full blur-[120px] opacity-25"
            style={{ background: product.accentGlow }}
          />

          <div className="relative max-w-6xl mx-auto px-6 pt-10 pb-20">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-2 text-xs text-[#6E7566] mb-10"
            >
              <Link href="/" className="hover:text-white transition-colors">
                Beranda
              </Link>
              <span>/</span>
              <span>Produk</span>
              <span>/</span>
              <span className="text-white font-medium">{product.name}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
              {/* Left Hero Copy */}
              <div className="lg:col-span-6 space-y-6">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/10 bg-[#121510]/90 text-xs font-medium text-[#D8DFD0]">
                  <span
                    className="w-5 h-5 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: product.accentMuted }}
                  >
                    {renderProductIcon(
                      product.iconKey,
                      product.accent,
                      "w-2.5 h-2.5"
                    )}
                  </span>
                  <span>{product.name}</span>
                </div>

                <h1 className="text-[clamp(2.4rem,4.4vw,3.5rem)] font-extrabold tracking-tight leading-[1.06] text-white text-balance">
                  {product.headlineLead}{" "}
                  <span style={{ color: product.accent }}>
                    {product.headlineAccent}
                  </span>
                </h1>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#9FA696] max-w-lg">
                  {product.subtitle}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href="#pilih-paket"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-semibold rounded-full text-[#0B0D09] transition-transform duration-150 hover:scale-[1.02] whitespace-nowrap"
                    style={{ backgroundColor: product.accent }}
                  >
                    <span>Mulai dengan {product.name}</span>
                    <FontAwesomeIcon
                      icon={faArrowRight}
                      className="w-3 h-3"
                    />
                  </a>

                  <Link
                    href="/model-harga"
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-[13px] font-medium rounded-full border border-white/12 bg-[#121510] text-white hover:border-white/25 transition-colors whitespace-nowrap"
                  >
                    <span>Lihat model &amp; harga</span>
                  </Link>
                </div>

                {/* Product Tags */}
                <div className="flex flex-wrap items-center gap-2 pt-2">
                  {product.pills.map((pill) => (
                    <span
                      key={pill}
                      className="px-2.5 py-1 text-[11px] font-medium rounded-md border border-white/[0.08] bg-[#121510]/80 text-[#9FA696]"
                    >
                      {pill}
                    </span>
                  ))}
                </div>
              </div>

              {/* Right Hero Ringkasan Card */}
              <div className="lg:col-span-6">
                <div
                  className="rounded-2xl border bg-[#10130E]/90 p-6 sm:p-7 backdrop-blur-sm"
                  style={{
                    borderColor: `${product.accent}33`,
                  }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <span className="text-[11px] font-semibold tracking-[0.12em] text-[#8E9585] uppercase">
                      Ringkasan
                    </span>
                    <span
                      className="w-8 h-8 rounded-lg flex items-center justify-center border border-white/[0.08]"
                      style={{ backgroundColor: product.accentMuted }}
                    >
                      {renderProductIcon(
                        product.iconKey,
                        product.accent,
                        "w-3.5 h-3.5"
                      )}
                    </span>
                  </div>

                  {/* Interactive Timer Widget for Jam Pakai */}
                  {product.hasTimerWidget && (
                    <div className="mb-6 rounded-xl border border-white/[0.08] bg-[#0B0D09] p-4 space-y-4">
                      <div className="flex items-center justify-between text-[11px]">
                        <span
                          className="font-semibold tracking-wider uppercase"
                          style={{
                            color: timerRunning ? product.accent : "#8E9585",
                          }}
                        >
                          {timerRunning ? "● BERJALAN" : "○ DIJEDA"}
                        </span>
                        <span className="text-[#8E9585]">Sisa jam pakai</span>
                      </div>

                      <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight tabular-nums text-white">
                        {formatTimer(remainingSeconds)}
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setTimerRunning(true)}
                          className={`inline-flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                            timerRunning
                              ? "text-[#0B0D09]"
                              : "border border-white/10 bg-[#141711] text-[#D8DFD0] hover:border-white/25"
                          }`}
                          style={
                            timerRunning
                              ? { backgroundColor: product.accent }
                              : undefined
                          }
                        >
                          <FontAwesomeIcon icon={faPlay} className="w-3 h-3" />
                          <span>PLAY</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setTimerRunning(false)}
                          className={`inline-flex items-center justify-center gap-2 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
                            !timerRunning
                              ? "text-[#0B0D09]"
                              : "border border-white/10 bg-[#141711] text-[#D8DFD0] hover:border-white/25"
                          }`}
                          style={
                            !timerRunning
                              ? { backgroundColor: product.accent }
                              : undefined
                          }
                        >
                          <FontAwesomeIcon icon={faPause} className="w-3 h-3" />
                          <span>PAUSE</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="divide-y divide-white/[0.07]">
                    {product.summaryRows.map((row) => (
                      <div
                        key={row.label}
                        className="py-3.5 flex items-center justify-between gap-4 text-xs sm:text-[13px]"
                      >
                        <span className="text-[#8E9585]">{row.label}</span>
                        <span className="font-semibold text-white text-right">
                          {row.value}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3 Highlight Cards */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {product.highlights.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-white/[0.07] bg-[#121510] p-6 space-y-4"
              >
                <span
                  className="w-9 h-9 rounded-xl flex items-center justify-center border border-white/[0.08]"
                  style={{ backgroundColor: product.accentMuted }}
                >
                  <FontAwesomeIcon
                    icon={faCheck}
                    className="w-3.5 h-3.5"
                    style={{ color: product.accent }}
                  />
                </span>
                <div>
                  <h3 className="text-base font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#8E9585]">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Tier Selector Section */}
        <section id="pilih-paket" className="max-w-6xl mx-auto px-6 py-14">
          <div className="mb-10">
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
              <span
                className="w-6 h-px"
                style={{ backgroundColor: product.accent }}
              />
              <span>Pilih Paketnya</span>
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Pilih yang paling pas buat kamu.
            </h2>
          </div>

          <div
            className={`grid grid-cols-1 gap-5 ${
              isTwoTiers ? "md:grid-cols-2" : "md:grid-cols-3"
            }`}
          >
            {product.tiers.map((tier) => {
              const isSelected = tier.id === selectedTier.id;
              return (
                <div
                  key={tier.id}
                  onClick={() => setSelectedTierId(tier.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedTierId(tier.id);
                    }
                  }}
                  className={`rounded-2xl border p-7 flex flex-col justify-between transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#141811]"
                      : "border-white/[0.07] bg-[#121510] hover:border-white/15"
                  }`}
                  style={
                    isSelected
                      ? { borderColor: product.accent }
                      : undefined
                  }
                >
                  <div>
                    <p className="text-[11px] font-semibold tracking-[0.12em] text-[#8E9585] uppercase">
                      {tier.name}
                    </p>
                    <p className="mt-3 text-3xl font-extrabold tracking-tight tabular-nums text-white">
                      {formatCurrency(tier.priceIdr, currency)}
                    </p>
                    <p className="mt-1 text-xs text-[#6E7566]">
                      {tier.periodLabel}
                    </p>

                    <ul className="mt-6 space-y-2.5">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-xs text-[#C6CEC0]"
                        >
                          <FontAwesomeIcon
                            icon={faCheck}
                            className="w-3 h-3 mt-0.5 shrink-0"
                            style={{ color: product.accent }}
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setSelectedTierId(tier.id);
                    }}
                    className={`mt-8 w-full py-2.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                      isSelected
                        ? "text-[#0B0D09]"
                        : "border border-white/10 bg-[#0D100B] text-white hover:border-white/25"
                    }`}
                    style={
                      isSelected
                        ? { backgroundColor: product.accent }
                        : undefined
                    }
                  >
                    {isSelected ? "Dipilih ✓" : tier.buttonLabel}
                  </button>
                </div>
              );
            })}
          </div>

          {/* Selection Summary Bar */}
          <div className="mt-5 rounded-2xl border border-white/[0.07] bg-[#121510] px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] text-[#6E7566]">Paket dipilih</p>
              <p className="text-sm font-bold text-white mt-0.5 tabular-nums">
                {selectedTier.name} ·{" "}
                {formatCurrency(selectedTier.priceIdr, currency)}
              </p>
            </div>
            <Link
              href={`/daftar?produk=${product.slug}&paket=${selectedTier.id}`}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-full text-[#0B0D09] transition-transform duration-150 hover:scale-[1.02] whitespace-nowrap"
              style={{ backgroundColor: product.accent }}
            >
              <span>Lanjut daftar</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
            </Link>
          </div>
        </section>

        {/* 3-Step Cara Mulai */}
        <section className="max-w-6xl mx-auto px-6 py-14">
          <div className="mb-10">
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
              <span
                className="w-6 h-px"
                style={{ backgroundColor: product.accent }}
              />
              <span>Cara Mulai</span>
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Tiga langkah, langsung jalan.
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {product.steps.map((step) => (
              <div
                key={step.number}
                className="relative overflow-hidden rounded-2xl border border-white/[0.07] bg-[#121510] p-6 space-y-5"
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute top-2 right-5 text-6xl font-extrabold tracking-tighter text-white/[0.04] select-none"
                >
                  {step.number}
                </span>

                <span
                  className="inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-extrabold text-[#0B0D09]"
                  style={{ backgroundColor: product.accent }}
                >
                  {step.number}
                </span>

                <div>
                  <h3 className="text-base font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-1.5 text-xs sm:text-[13px] leading-relaxed text-[#8E9585]">
                    {step.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-3xl mx-auto px-6 py-16">
          <div className="mb-8">
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
              <span
                className="w-6 h-px"
                style={{ backgroundColor: product.accent }}
              />
              <span>Pertanyaan Umum</span>
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Seputar {product.name}.
            </h2>
          </div>

          <FaqAccordion items={product.faqs} />
        </section>

        {/* Bottom CTA */}
        <section className="relative overflow-hidden border-t border-white/[0.06]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-[460px] h-[220px] rounded-full blur-[120px] opacity-25"
            style={{ background: product.accentGlow }}
          />
          <div className="relative max-w-3xl mx-auto px-6 py-20 text-center space-y-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              {product.ctaHeadline}
            </h2>
            <p className="text-sm text-[#8E9585] max-w-md mx-auto">
              Buat akun gratis tanpa kartu kredit. Saldo awal kosong, isi lewat
              QRIS kapan saja.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href={`/daftar?produk=${product.slug}`}
                className="inline-flex items-center gap-2 px-6 py-2.5 text-[13px] font-semibold rounded-full text-[#0B0D09] transition-transform duration-150 hover:scale-[1.02]"
                style={{ backgroundColor: product.accent }}
              >
                <span>Buat akun gratis</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
              <Link
                href="/dokumentasi"
                className="inline-flex items-center justify-center px-6 py-2.5 text-[13px] font-medium rounded-full border border-white/12 bg-[#121510] text-white hover:border-white/25 transition-colors"
              >
                Baca dokumentasi
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
