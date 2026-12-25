"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faArrowRightArrowLeft,
  faBars,
  faShieldHalved,
} from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useMowel } from "@/context/MowelContext";
import { formatCurrency, IDR_PER_USD } from "@/lib/mowel-data";

interface ModelRow {
  id: string;
  name: string;
  provider: string;
  providerSlug?: string;
  badgeChar: string;
  badgeColor: string;
  logoUrl?: string | null;
  contextWindow: string;
  maxOutput: string;
  inputs: string[];
  inputIdrPerMillion: number;
  outputIdrPerMillion: number;
}


const CATEGORY_LABEL: Record<string, string> = {
  text: "Teks",
  image: "Gambar",
  audio: "Audio",
  video: "Video",
  document: "Dokumen",
};

function formatTokens(value: number | null | undefined): string {
  if (!value) return "-";
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(0)}M`;
  if (value >= 1_000) return `${(value / 1_000).toFixed(0)}K`;
  return String(value);
}

export default function ModelHargaPage() {
  const { currency, setCurrency } = useMowel();

  const [models, setModels] = useState<ModelRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [inputRateIdr, setInputRateIdr] = useState<number>(48000);
  const [outputRateIdr, setOutputRateIdr] = useState<number>(240000);
  const [inputMillions, setInputMillions] = useState<number>(1);
  const [outputMillions, setOutputMillions] = useState<number>(0.3);

  // Calculate costs (consistent with backend: Math.round per token units)
  const inputCostIdr = Math.round(inputRateIdr * inputMillions);
  const outputCostIdr = Math.round(outputRateIdr * outputMillions);
  const totalCostIdr = inputCostIdr + outputCostIdr;

  useEffect(() => {
    let cancelled = false;

    async function fetchModels() {
      try {
        setLoading(true);
        setError(null);

        const res = await fetch("/api/v1/models", { cache: "no-store" });
        if (!res.ok) {
          throw new Error("Gagal memuat daftar model dari server");
        }

        const json = await res.json();
        const data = json.data ?? [];
        const rows: ModelRow[] = data.map((m: any) => {
          return {
            id: m.name,
            name: m.displayName || m.name,
            provider: m.provider,
            providerSlug: m.providerSlug,
            badgeChar: m.provider?.slice(0, 1).toUpperCase() ?? "?",
            badgeColor: "#8E9585",
            logoUrl: m.providerLogoUrl ?? null,
            contextWindow: formatTokens(m.contextWindow),
            maxOutput: formatTokens(m.maxOutput),
            inputs: (m.category ?? []).map((c: string) =>
              CATEGORY_LABEL[c] ?? c
            ),
            inputIdrPerMillion: Number(m.inputPrice ?? 0),
            outputIdrPerMillion: Number(m.outputPrice ?? 0),
          };
        });

        if (!cancelled) {
          setModels(rows);
          if (rows.length > 0) {
            setInputRateIdr(rows[0].inputIdrPerMillion);
            setOutputRateIdr(rows[0].outputIdrPerMillion);
          }
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Terjadi kesalahan saat memuat model"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchModels();

    return () => {
      cancelled = true;
    };
  }, []);

  const displayInputRate =
    currency === "IDR"
      ? inputRateIdr
      : Number((inputRateIdr / IDR_PER_USD).toFixed(2));
  const displayOutputRate =
    currency === "IDR"
      ? outputRateIdr
      : Number((outputRateIdr / IDR_PER_USD).toFixed(2));

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D09] text-[#F4F7EF]">
      <Navbar />

      <main className="flex-1">
        {/* Hero Split */}
        <section className="relative overflow-hidden border-b border-white/[0.06] mowel-grid-bg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 right-10 w-[560px] h-[440px] rounded-full blur-[140px] opacity-30"
            style={{ background: "rgba(197, 241, 84, 0.18)" }}
          />

          <div className="relative max-w-6xl mx-auto px-6 py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-6 space-y-6">
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
                <span className="w-6 h-px bg-[#C5F154]" />
                <span>Model &amp; Harga</span>
              </div>

              <h1 className="text-[clamp(2.4rem,4.4vw,3.5rem)] font-extrabold tracking-tight leading-[1.06] text-white text-balance">
                Semua model.{" "}
                <span className="text-[#C5F154]">Harga jelas</span> per token.
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#9FA696] max-w-md">
                Bandingkan context window, jenis input, dan harga input serta
                output tiap model. Semua dihitung per 1 juta token.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <div className="inline-flex items-center p-1 rounded-full bg-[#121510] border border-white/10">
                  <button
                    type="button"
                    onClick={() => setCurrency("IDR")}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                      currency === "IDR"
                        ? "bg-[#C5F154] text-[#0B0D09]"
                        : "text-[#8E9585] hover:text-white"
                    }`}
                  >
                    IDR
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrency("USD")}
                    className={`px-3.5 py-1.5 text-xs font-bold rounded-full transition-colors cursor-pointer ${
                      currency === "USD"
                        ? "bg-[#C5F154] text-[#0B0D09]"
                        : "text-[#8E9585] hover:text-white"
                    }`}
                  >
                    USD
                  </button>
                </div>

                <Link
                  href="/user/credits"
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors"
                >
                  <span>Isi saldo PAYG</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                </Link>
              </div>
            </div>

            {/* Right 3 Stacked Info Cards */}
            <div className="lg:col-span-6 space-y-3.5">
              {[
                {
                  icon: faBars,
                  color: "#C5F154",
                  bg: "rgba(197, 241, 84, 0.12)",
                  title: "Harga per 1 juta token",
                  desc: "Tarif ditampilkan per juta token, supaya mudah dibandingkan antar model.",
                },
                {
                  icon: faArrowRightArrowLeft,
                  color: "#6EE7B7",
                  bg: "rgba(110, 231, 183, 0.12)",
                  title: "Input dan output terpisah",
                  desc: "Token yang kamu kirim dan token yang dihasilkan punya tarif masing-masing.",
                },
                {
                  icon: faShieldHalved,
                  color: "#FDBA74",
                  bg: "rgba(253, 186, 116, 0.12)",
                  title: "Mengikuti plan atau saldo",
                  desc: "Model yang bisa kamu pakai mengikuti plan atau saldo PAYG kamu.",
                },
              ].map((card) => (
                <div
                  key={card.title}
                  className="rounded-2xl border border-white/[0.07] bg-[#121510]/90 p-5 flex items-start gap-4"
                >
                  <span
                    className="w-9 h-9 rounded-xl border border-white/[0.08] flex items-center justify-center shrink-0"
                    style={{ backgroundColor: card.bg }}
                  >
                    <FontAwesomeIcon
                      icon={card.icon}
                      className="w-3.5 h-3.5"
                      style={{ color: card.color }}
                    />
                  </span>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      {card.title}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-[#8E9585]">
                      {card.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Katalog Model Table */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
                <span className="w-6 h-px bg-[#C5F154]" />
                <span>Katalog Model</span>
              </div>
              <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Spesifikasi dan tarif.
              </h2>
            </div>

            <p className="text-xs text-[#6E7566]">
              Harga dalam {currency} · per 1 juta token (klik baris untuk
              hitung)
            </p>
          </div>

          <div className="rounded-2xl border border-white/[0.07] bg-[#121510] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-white/[0.07] text-[10px] font-semibold tracking-[0.1em] text-[#6E7566] uppercase">
                    <th className="py-3.5 px-5">Model</th>
                    <th className="py-3.5 px-4">Jenis Input</th>
                    <th className="py-3.5 px-4 text-right">Context Window</th>
                    <th className="py-3.5 px-4 text-right">Output Maks.</th>
                    <th className="py-3.5 px-4 text-right">Harga Input</th>
                    <th className="py-3.5 px-5 text-right">Harga Output</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.06] text-xs">
                  {loading ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#8E9585]">
                        Memuat daftar model...
                      </td>
                    </tr>
                  ) : error ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#fb7185]">
                        {error}
                      </td>
                    </tr>
                  ) : models.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-[#8E9585]">
                        Tidak ada model tersedia saat ini.
                      </td>
                    </tr>
                  ) : (
                    models.map((model) => (
                      <tr
                        key={model.id}
                        onClick={() => {
                          setInputRateIdr(model.inputIdrPerMillion);
                          setOutputRateIdr(model.outputIdrPerMillion);
                        }}
                        className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                      >
                        <td className="py-4 px-5">
                          <div className="flex items-center gap-3">
                            {model.logoUrl ? (
                              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-white/5 overflow-hidden">
                                <Image
                                  src={model.logoUrl}
                                  alt={model.provider}
                                  width={28}
                                  height={28}
                                  className="w-full h-full object-contain p-0.5"
                                />
                              </div>
                            ) : (
                              <span
                                className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-extrabold text-[#0B0D09] shrink-0"
                                style={{ backgroundColor: model.badgeColor }}
                              >
                                {model.badgeChar}
                              </span>
                            )}
                            <div>
                              <p className="font-bold text-white">{model.name}</p>
                              <p
                                className="font-mono text-[11px]"
                                style={{ color: model.badgeColor }}
                              >
                                {model.id}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                            {model.inputs.map((inp) => (
                              <span
                                key={inp}
                                className="px-2 py-0.5 rounded border border-white/[0.08] bg-[#0B0D09] text-[10px] text-[#C6CEC0]"
                              >
                                {inp}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-right font-mono tabular-nums text-[#D8DFD0]">
                          {model.contextWindow}
                        </td>
                        <td className="py-4 px-4 text-right font-mono tabular-nums text-[#D8DFD0]">
                          {model.maxOutput}
                        </td>
                        <td className="py-4 px-4 text-right font-semibold tabular-nums text-white">
                          {formatCurrency(model.inputIdrPerMillion, currency)}
                        </td>
                        <td className="py-4 px-5 text-right font-semibold tabular-nums text-white">
                          {formatCurrency(model.outputIdrPerMillion, currency)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* Estimasi Biaya Calculator */}
        <section className="max-w-6xl mx-auto px-6 py-14">
          <div className="mb-8">
            <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
              <span className="w-6 h-px bg-[#C5F154]" />
              <span>Estimasi Biaya</span>
            </div>
            <h2 className="mt-3 text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Hitung sebelum kirim request.
            </h2>
            <p className="mt-2 text-sm text-[#9FA696]">
              Masukkan harga dari tabel di atas atau klik salah satu baris
              model, lalu geser jumlah token untuk melihat perkiraan biayanya.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left Controls */}
            <div className="lg:col-span-7 rounded-2xl border border-white/[0.07] bg-[#121510] p-6 sm:p-7 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-2">
                  <span className="text-xs text-[#9FA696]">
                    Harga input / 1 juta token ({currency})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={currency === "IDR" ? 1000 : 0.1}
                    value={displayInputRate}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setInputRateIdr(
                        currency === "IDR" ? val : Math.round(val * IDR_PER_USD)
                      );
                    }}
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] font-mono text-sm text-white focus:outline-none focus:border-[#C5F154]"
                  />
                </label>

                <label className="block space-y-2">
                  <span className="text-xs text-[#9FA696]">
                    Harga output / 1 juta token ({currency})
                  </span>
                  <input
                    type="number"
                    min={0}
                    step={currency === "IDR" ? 1000 : 0.1}
                    value={displayOutputRate}
                    onChange={(e) => {
                      const val = Math.max(0, Number(e.target.value) || 0);
                      setOutputRateIdr(
                        currency === "IDR" ? val : Math.round(val * IDR_PER_USD)
                      );
                    }}
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] font-mono text-sm text-white focus:outline-none focus:border-[#C5F154]"
                  />
                </label>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#9FA696]">Token input</span>
                  <span className="font-mono font-bold tabular-nums text-[#C5F154]">
                    {inputMillions.toLocaleString("id-ID")} juta
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={10}
                  step={0.1}
                  value={inputMillions}
                  onChange={(e) => setInputMillions(Number(e.target.value))}
                  className="w-full mowel-slider"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#9FA696]">Token output</span>
                  <span className="font-mono font-bold tabular-nums text-[#C5F154]">
                    {outputMillions.toLocaleString("id-ID")} juta
                  </span>
                </div>
                <input
                  type="range"
                  min={0.1}
                  max={5}
                  step={0.1}
                  value={outputMillions}
                  onChange={(e) => setOutputMillions(Number(e.target.value))}
                  className="w-full mowel-slider"
                />
              </div>
            </div>

            {/* Right Summary Card */}
            <div className="lg:col-span-5 rounded-2xl border border-[#C5F154]/30 bg-[#10140D] p-6 sm:p-7 flex flex-col justify-between gap-6">
              <div>
                <p className="text-xs text-[#8E9585]">Perkiraan biaya</p>
                <p className="mt-2 text-4xl font-extrabold tracking-tight tabular-nums text-white">
                  {formatCurrency(totalCostIdr, currency, {
                    decimalsUsd: 2,
                  })}
                </p>

                <div className="mt-6 pt-5 border-t border-white/[0.07] space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E9585]">Biaya input</span>
                    <span className="font-mono font-semibold tabular-nums text-white">
                      {formatCurrency(inputCostIdr, currency, {
                        decimalsUsd: 2,
                      })}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-[#8E9585]">Biaya output</span>
                    <span className="font-mono font-semibold tabular-nums text-white">
                      {formatCurrency(outputCostIdr, currency, {
                        decimalsUsd: 2,
                      })}
                    </span>
                  </div>
                </div>
              </div>

              <Link
                href="/user/credits"
                className="w-full inline-flex items-center justify-center gap-2 py-3 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors"
              >
                <span>Isi saldo PAYG</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
            </div>
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="relative overflow-hidden border-t border-white/[0.06]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 mx-auto w-[460px] h-[220px] rounded-full blur-[130px] opacity-25"
            style={{ background: "rgba(197, 241, 84, 0.2)" }}
          />
          <div className="relative max-w-3xl mx-auto px-6 py-20 text-center space-y-5">
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              Sudah ketemu modelnya?
            </h2>
            <p className="text-sm text-[#8E9585] max-w-md mx-auto">
              Buat akun gratis, ambil API key, dan kirim request pertamamu.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors"
              >
                <span>Buat akun gratis</span>
                <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
              </Link>
              <Link
                href="/dokumentasi"
                className="inline-flex items-center justify-center px-6 py-2.5 text-xs font-medium rounded-full border border-white/12 bg-[#121510] text-white hover:border-white/25 transition-colors"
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
