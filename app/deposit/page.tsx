"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBars,
  faCheck,
  faClockRotateLeft,
  faDollarSign,
  faMagnifyingGlass,
  faQrcode,
} from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import FaqAccordion from "@/components/FaqAccordion";
import { useMowel } from "@/context/MowelContext";
import { DEPOSIT_FAQS, formatCurrency } from "@/lib/mowel-data";

const PRESET_AMOUNTS = [50000, 100000, 250000, 500000];
const MIN_DEPOSIT_IDR = 20000;

export default function DepositPage() {
  const { currency, balanceIdr, deposits, addDeposit } = useMowel();

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [amountIdr, setAmountIdr] = useState<number>(100000);
  const [customInput, setCustomInput] = useState<string>("100000");

  const handleSelectPreset = (val: number) => {
    setAmountIdr(val);
    setCustomInput(String(val));
  };

  const handleCustomChange = (raw: string) => {
    const numeric = Number(raw.replace(/\D/g, "")) || 0;
    setCustomInput(raw.replace(/\D/g, ""));
    setAmountIdr(numeric);
  };

  const isValidAmount = amountIdr >= MIN_DEPOSIT_IDR;

  const handleCreateQris = () => {
    if (!isValidAmount) return;
    setStep(2);
  };

  const handleCompletePayment = () => {
    addDeposit(amountIdr);
    setStep(3);
  };

  const handleReset = () => {
    setStep(1);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D09] text-[#F4F7EF]">
      <Navbar />

      <main className="flex-1">
        {/* Hero & Checkout Section */}
        <section className="relative overflow-hidden border-b border-white/[0.06] mowel-grid-bg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/3 w-[560px] h-[440px] rounded-full blur-[140px] opacity-30"
            style={{ background: "rgba(110, 231, 183, 0.2)" }}
          />

          <div className="relative max-w-6xl mx-auto px-6 py-16">
            <div className="max-w-xl mb-10 space-y-4">
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
                <span className="w-6 h-px bg-[#C5F154]" />
                <span>Deposit</span>
              </div>

              <h1 className="text-[clamp(2.4rem,4.4vw,3.5rem)] font-extrabold tracking-tight leading-[1.06] text-white">
                Isi saldo lewat <span className="text-[#6EE7B7]">QRIS.</span>
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#9FA696]">
                Saldo PAYG tidak hangus. Kamu hanya membayar token yang
                terpakai, sesuai harga input dan output tiap model.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 3-Step Card */}
              <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#121510] p-6 sm:p-7 space-y-6">
                {/* Stepper Pills */}
                <div className="flex flex-wrap items-center gap-3 text-xs">
                  {[
                    { num: 1, label: "Nominal" },
                    { num: 2, label: "Bayar" },
                    { num: 3, label: "Selesai" },
                  ].map((item) => {
                    const active = step === item.num;
                    const passed = step > item.num;
                    return (
                      <div
                        key={item.num}
                        className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border text-xs font-medium ${
                          active
                            ? "border-[#C5F154]/50 bg-[#1B2214] text-white"
                            : passed
                              ? "border-[#6EE7B7]/40 bg-[#121C16] text-[#6EE7B7]"
                              : "border-white/[0.08] bg-[#0B0D09] text-[#6E7566]"
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            active
                              ? "bg-[#C5F154] text-[#0B0D09]"
                              : passed
                                ? "bg-[#6EE7B7] text-[#0B0D09]"
                                : "bg-white/10 text-[#8E9585]"
                          }`}
                        >
                          {passed ? "✓" : item.num}
                        </span>
                        <span>{item.label}</span>
                      </div>
                    );
                  })}
                </div>

                {step === 1 && (
                  <>
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        Pilih nominal
                      </h2>
                      <p className="mt-1 text-xs text-[#8E9585]">
                        Pilih salah satu, atau ketik nominal lain. Nominal
                        minimum: {formatCurrency(MIN_DEPOSIT_IDR, "IDR")}.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {PRESET_AMOUNTS.map((val) => {
                        const selected = amountIdr === val;
                        return (
                          <button
                            key={val}
                            type="button"
                            onClick={() => handleSelectPreset(val)}
                            className={`h-11 rounded-xl border text-xs font-bold tabular-nums transition-colors cursor-pointer ${
                              selected
                                ? "border-[#C5F154] bg-[#192013] text-[#C5F154]"
                                : "border-white/10 bg-[#0D100B] text-white hover:border-white/25"
                            }`}
                          >
                            Rp {val.toLocaleString("id-ID")}
                          </button>
                        );
                      })}
                    </div>

                    <label className="block space-y-2">
                      <span className="text-xs text-[#8E9585]">
                        Nominal lain (Rp)
                      </span>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs text-[#6E7566] font-mono">
                          Rp
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          value={customInput}
                          onChange={(e) => handleCustomChange(e.target.value)}
                          placeholder="100000"
                          className="w-full h-11 pl-10 pr-4 rounded-xl border border-white/10 bg-[#0B0D09] font-mono text-sm text-white focus:outline-none focus:border-[#C5F154]"
                        />
                      </div>
                      {!isValidAmount && (
                        <p className="text-[11px] text-[#FB9274]">
                          Nominal minimum deposit adalah Rp 20.000.
                        </p>
                      )}
                    </label>

                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/[0.06]">
                      <span className="text-[11px] text-[#6E7566]">
                        Pembayaran lewat QRIS · tanpa kartu kredit
                      </span>
                      <button
                        type="button"
                        disabled={!isValidAmount}
                        onClick={handleCreateQris}
                        className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] disabled:opacity-40 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        <span>Buat kode QRIS</span>
                        <FontAwesomeIcon
                          icon={faArrowRight}
                          className="w-3 h-3"
                        />
                      </button>
                    </div>
                  </>
                )}

                {step === 2 && (
                  <div className="space-y-5">
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        Pindai kode QRIS
                      </h2>
                      <p className="mt-1 text-xs text-[#8E9585]">
                        Gunakan BCA Mobile, Mandiri Livin, GoPay, OVO, DANA,
                        atau aplikasi pembayaran berlogo QRIS.
                      </p>
                    </div>

                    <div className="rounded-xl border border-white/10 bg-[#0B0D09] p-6 flex flex-col sm:flex-row items-center gap-6">
                      <div className="w-36 h-36 rounded-xl bg-white p-3 flex items-center justify-center shrink-0">
                        <FontAwesomeIcon
                          icon={faQrcode}
                          className="w-28 h-28 text-[#0B0D09]"
                        />
                      </div>
                      <div className="space-y-2 text-xs">
                        <p className="text-[#8E9585]">Total bayar</p>
                        <p className="text-2xl font-extrabold tabular-nums text-white">
                          Rp {amountIdr.toLocaleString("id-ID")}
                        </p>
                        <p className="text-[#6EE7B7]">
                          Merchant: PT Mowel AI Indonesia
                        </p>
                        <div className="pt-2 flex flex-wrap gap-2.5">
                          <button
                            type="button"
                            onClick={handleCompletePayment}
                            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C5F154] text-[#0B0D09] font-semibold cursor-pointer"
                          >
                            <FontAwesomeIcon
                              icon={faCheck}
                              className="w-3 h-3"
                            />
                            <span>Konfirmasi pembayaran</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleReset}
                            className="px-4 py-2 rounded-full border border-white/15 text-[#D8DFD0] hover:text-white cursor-pointer"
                          >
                            Ubah nominal
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-5 py-2">
                    <span className="w-10 h-10 rounded-full bg-[#6EE7B7]/15 border border-[#6EE7B7]/30 flex items-center justify-center text-[#6EE7B7]">
                      <FontAwesomeIcon icon={faCheck} className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-white">
                        Saldo berhasil ditambahkan.
                      </h2>
                      <p className="mt-1 text-xs text-[#8E9585]">
                        Deposit sebesar{" "}
                        <span className="font-semibold text-white">
                          Rp {amountIdr.toLocaleString("id-ID")}
                        </span>{" "}
                        telah masuk ke saldo PAYG akunmu.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        onClick={handleReset}
                        className="px-5 py-2.5 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-semibold cursor-pointer"
                      >
                        Deposit lagi
                      </button>
                      <Link
                        href="/dokumentasi"
                        className="px-5 py-2.5 rounded-full border border-white/15 text-xs font-medium text-white hover:border-white/30"
                      >
                        Lihat dokumentasi
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Ringkasan Card */}
              <div className="lg:col-span-5 space-y-4">
                <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-6 space-y-5">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold tracking-[0.12em] text-[#8E9585] uppercase">
                      Ringkasan
                    </span>
                    <span className="px-2.5 py-0.5 rounded bg-[#121C16] border border-[#6EE7B7]/30 text-[10px] font-bold text-[#6EE7B7]">
                      QRIS
                    </span>
                  </div>

                  <p className="text-3xl font-extrabold tabular-nums text-white">
                    {formatCurrency(amountIdr, currency)}
                  </p>

                  <div className="divide-y divide-white/[0.07] text-xs">
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-[#8E9585]">Nominal deposit</span>
                      <span className="font-mono font-semibold tabular-nums text-white">
                        {formatCurrency(amountIdr, currency)}
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-[#8E9585]">Biaya layanan</span>
                      <span className="font-semibold text-[#6EE7B7]">
                        Gratis ({formatCurrency(0, currency)})
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-[#8E9585]">Masa berlaku saldo</span>
                      <span className="font-semibold text-white">
                        Tidak hangus
                      </span>
                    </div>
                    <div className="py-3 flex items-center justify-between">
                      <span className="text-[#8E9585]">Saldo PAYG saat ini</span>
                      <span className="font-mono font-semibold tabular-nums text-[#C5F154]">
                        {formatCurrency(balanceIdr, currency)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.07] bg-[#121510] p-5 space-y-1">
                  <p className="text-xs font-bold text-white">
                    Tanpa kartu kredit
                  </p>
                  <p className="text-xs text-[#8E9585]">
                    Saldo awal kosong. Isi kapan saja lewat QRIS.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Riwayat Deposit */}
        <section className="max-w-6xl mx-auto px-6 py-16">
          <h2 className="text-2xl font-extrabold tracking-tight text-white mb-6">
            Riwayat deposit
          </h2>

          {deposits.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-white/12 bg-[#10130E] py-16 px-6 text-center space-y-2.5">
              <span className="w-10 h-10 mx-auto rounded-xl border border-white/[0.08] bg-[#141711] flex items-center justify-center text-[#8E9585]">
                <FontAwesomeIcon icon={faClockRotateLeft} className="w-4 h-4" />
              </span>
              <p className="text-sm font-bold text-white">Belum ada deposit</p>
              <p className="text-xs text-[#6E7566] max-w-sm mx-auto">
                Riwayat deposit akan muncul di sini setelah kamu mengisi saldo
                pertama.
              </p>
            </div>
          ) : (
            <div className="rounded-2xl border border-white/[0.07] bg-[#121510] divide-y divide-white/[0.06]">
              {deposits.map((dep) => (
                <div
                  key={dep.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-mono font-semibold text-white">
                      {dep.id}
                    </p>
                    <p className="text-[#6E7566] mt-0.5">{dep.createdAt}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="px-2 py-0.5 rounded bg-[#121C16] text-[#6EE7B7] font-semibold">
                      {dep.status}
                    </span>
                    <span className="font-mono font-bold tabular-nums text-white">
                      +{formatCurrency(dep.amountIdr, currency)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* 3 Info Cards */}
        <section className="max-w-6xl mx-auto px-6 py-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div className="rounded-2xl border border-white/[0.07] bg-[#121510] p-6 space-y-4">
              <span className="w-9 h-9 rounded-xl border border-white/[0.08] bg-[#C5F154]/10 flex items-center justify-center text-[#C5F154]">
                <FontAwesomeIcon icon={faDollarSign} className="w-3.5 h-3.5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-white">
                  Saldo tidak hangus
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#8E9585]">
                  Saldo PAYG tetap ada sampai kamu memakainya.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#121510] p-6 space-y-4">
              <span className="w-9 h-9 rounded-xl border border-white/[0.08] bg-[#6EE7B7]/10 flex items-center justify-center text-[#6EE7B7]">
                <FontAwesomeIcon icon={faBars} className="w-3.5 h-3.5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-white">
                  Bayar per token
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#8E9585]">
                  Kamu hanya membayar token input dan output yang terpakai.
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#121510] p-6 space-y-4">
              <span className="w-9 h-9 rounded-xl border border-white/[0.08] bg-[#FDBA74]/10 flex items-center justify-center text-[#FDBA74]">
                <FontAwesomeIcon
                  icon={faMagnifyingGlass}
                  className="w-3.5 h-3.5"
                />
              </span>
              <div>
                <h3 className="text-base font-bold text-white">
                  Cek harga dulu
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#8E9585]">
                  Lihat harga input dan output tiap model per 1 juta token.
                </p>
                <Link
                  href="/model-harga"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDBA74] hover:underline"
                >
                  <span>Lihat model &amp; harga</span>
                  <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Deposit FAQ */}
        <section className="max-w-3xl mx-auto px-6 py-20">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white mb-8">
            Pertanyaan seputar deposit.
          </h2>
          <FaqAccordion items={DEPOSIT_FAQS} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
