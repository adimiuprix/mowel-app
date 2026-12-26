"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCheck,
  faCode,
  faDollarSign,
  faEye,
  faEyeSlash,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/components/Navbar";
import { MinimalFooter } from "@/components/Footer";
import { authClient } from "@/lib/auth-client";

export default function DaftarPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referral, setReferral] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // 4-segment password strength meter matching Daftar_7addda73.png
  const strengthScore =
    (password.length >= 4 ? 1 : 0) +
    (password.length >= 8 ? 1 : 0) +
    (/[A-Z0-9]/.test(password) ? 1 : 0) +
    (/[^A-Za-z0-9]/.test(password) || password.length >= 12 ? 1 : 0);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    
    // Validasi
    if (!name.trim()) {
      setErrorMsg("Masukkan nama lengkap kamu.");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 8) {
      setErrorMsg("Password minimal 8 karakter.");
      return;
    }
    if (!acceptedTerms) {
      setErrorMsg(
        "Setujui syarat layanan dan kebijakan privasi untuk melanjutkan."
      );
      return;
    }

    setLoading(true);

    try {
      // Sign up dengan Better Auth
      const result = await authClient.signUp.email({
        email: email.trim(),
        password: password,
        name: name.trim(),
      });

      if (result.error) {
        setErrorMsg(result.error.message || "Terjadi kesalahan saat mendaftar.");
        setLoading(false);
        return;
      }

      // Sign up berhasil
      setSubmitted(true);
      
      // Redirect ke dashboard setelah 2 detik
      setTimeout(() => {
        router.push("/user");
      }, 2000);
    } catch (error) {
      console.error("Signup error:", error);
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Terjadi kesalahan. Silakan coba lagi.";
      setErrorMsg(`Error: ${errorMessage}`);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D09] text-[#F4F7EF]">
      <Navbar />

      <main className="flex-1 mowel-grid-bg flex items-center">
        <div className="max-w-6xl w-full mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Registration Form */}
          <div className="lg:col-span-6 max-w-md w-full space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Buat akun gratis.
              </h1>
              <p className="mt-2 text-xs text-[#8E9585]">
                Sudah punya akun?{" "}
                <Link
                  href="/signin"
                  className="font-semibold text-[#C5F154] underline underline-offset-4"
                >
                  Masuk
                </Link>
              </p>
            </div>

            {submitted ? (
              <div className="rounded-2xl border border-[#C5F154]/35 bg-[#121510] p-6 space-y-5">
                <span className="w-9 h-9 rounded-full bg-[#242D14] flex items-center justify-center text-[#C5F154]">
                  <FontAwesomeIcon icon={faCheck} className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Akun siap dipakai.
                  </h2>
                  <p className="mt-1 text-xs text-[#9FA696]">
                    Selamat datang, {name}. Saldo awalmu masih kosong — isi
                    lewat QRIS atau pilih Coding Plan.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <Link
                    href="/user"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-semibold hover:bg-[#d3f774]"
                  >
                    <span>Buka Dashboard</span>
                    <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                  </Link>
                  <Link
                    href="/user/credits"
                    className="px-4 py-2 rounded-full border border-white/15 bg-[#0B0D09] text-xs font-medium text-white"
                  >
                    Isi saldo QRIS
                  </Link>
                  <Link
                    href="/dokumentasi"
                    className="px-4 py-2 rounded-full border border-white/15 bg-[#0B0D09] text-xs font-medium text-white"
                  >
                    Dokumentasi API
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#D8DFD0]">
                    Nama
                  </span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Nama kamu"
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#121510] text-sm text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#D8DFD0]">
                    Email
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="kamu@contoh.com"
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#121510] text-sm text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
                  />
                </label>

                <div className="space-y-2">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#D8DFD0]">
                      Password
                    </span>
                    <div className="relative">
                      <input
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimal 8 karakter"
                        className="w-full h-11 pl-3.5 pr-10 rounded-xl border border-white/10 bg-[#121510] text-sm text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword
                            ? "Sembunyikan password"
                            : "Tampilkan password"
                        }
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E7566] hover:text-white cursor-pointer"
                      >
                        <FontAwesomeIcon
                          icon={showPassword ? faEyeSlash : faEye}
                          className="w-4 h-4"
                        />
                      </button>
                    </div>
                  </label>

                  {/* 4-segment Password Strength Meter */}
                  <div className="grid grid-cols-4 gap-2 pt-0.5">
                    {[1, 2, 3, 4].map((seg) => (
                      <div
                        key={seg}
                        className={`h-1 rounded-full transition-colors ${
                          strengthScore >= seg
                            ? strengthScore >= 3
                              ? "bg-[#C5F154]"
                              : "bg-[#FDBA74]"
                            : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                </div>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#D8DFD0]">
                    Kode referral{" "}
                    <span className="font-normal text-[#6E7566]">
                      (opsional)
                    </span>
                  </span>
                  <input
                    type="text"
                    value={referral}
                    onChange={(e) => setReferral(e.target.value)}
                    placeholder="Punya kode dari teman?"
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#121510] text-sm text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
                  />
                </label>

                <label className="flex items-center gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={acceptedTerms}
                    onChange={(e) => setAcceptedTerms(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#C5F154]"
                  />
                  <span className="text-xs text-[#C6CEC0]">
                    Saya menyetujui syarat layanan dan kebijakan privasi Mowel
                    AI.
                  </span>
                </label>

                {errorMsg && (
                  <p className="text-xs text-[#FB9274]">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#d3f774] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>{loading ? "Mendaftar..." : "Buat akun gratis"}</span>
                  {!loading && <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />}
                </button>
              </form>
            )}

            <p className="text-[11px] text-[#6E7566]">
              Tanpa kartu kredit. Saldo awal kosong.
            </p>
          </div>

          {/* Right Feature Showcase Card */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#10130E] p-7 sm:p-9 space-y-12">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-72 h-72 rounded-full blur-[110px] opacity-25"
                style={{ background: "rgba(197, 241, 84, 0.25)" }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-12 -left-12 w-72 h-72 rounded-full blur-[110px] opacity-20"
                style={{ background: "rgba(110, 231, 183, 0.25)" }}
              />

              <div className="relative space-y-3">
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#C5F154] uppercase">
                  Gratis Untuk Mulai
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.08] text-white">
                  Pilih model. Sambungkan. Mulai membangun.
                </h2>
              </div>

              <div className="relative space-y-3">
                <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D09]/90 p-4 flex items-center gap-4">
                  <span className="w-9 h-9 rounded-xl bg-[#C5F154]/12 border border-white/[0.08] flex items-center justify-center text-[#C5F154] shrink-0">
                    <FontAwesomeIcon icon={faCode} className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">Coding Plan</p>
                    <p className="text-[11px] text-[#8E9585]">
                      Jatah per 5 jam, minggu, dan bulan
                    </p>
                  </div>
                </div>

                <div className="sm:ml-6 rounded-2xl border border-white/[0.08] bg-[#0B0D09]/90 p-4 flex items-center gap-4">
                  <span className="w-9 h-9 rounded-xl bg-[#6EE7B7]/12 border border-white/[0.08] flex items-center justify-center text-[#6EE7B7] shrink-0">
                    <FontAwesomeIcon
                      icon={faDollarSign}
                      className="w-3.5 h-3.5"
                    />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">Saldo PAYG</p>
                    <p className="text-[11px] text-[#8E9585]">
                      Isi lewat QRIS, bayar per token
                    </p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/[0.08] bg-[#0B0D09]/90 p-4 flex items-center gap-4">
                  <span className="w-9 h-9 rounded-xl bg-[#FDBA74]/12 border border-white/[0.08] flex items-center justify-center text-[#FDBA74] shrink-0">
                    <FontAwesomeIcon icon={faUsers} className="w-3.5 h-3.5" />
                  </span>
                  <div>
                    <p className="text-xs font-bold text-white">
                      Komisi referral 5%
                    </p>
                    <p className="text-[11px] text-[#8E9585]">
                      Dari deposit dan pembelian plan temanmu
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      <MinimalFooter />
    </div>
  );
}
