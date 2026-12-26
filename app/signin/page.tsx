"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCheck,
  faEye,
  faEyeSlash,
} from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/components/Navbar";
import { MinimalFooter } from "@/components/Footer";
import { authClient } from "@/lib/auth-client";

export default function MasukPage() {
  const router = useRouter();
  const { data: session } = authClient.useSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!email.trim() || !email.includes("@")) {
      setErrorMsg("Masukkan alamat email yang valid.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }

    setLoading(true);

    try {
      const result = await authClient.signIn.email({
        email: email.trim(),
        password: password,
      });

      if (result.error) {
        setErrorMsg(result.error.message || "Email atau password salah.");
        setLoading(false);
        return;
      }

      // Login berhasil
      router.push("/user");
    } catch (error) {
      console.error("Login error:", error);
      setErrorMsg("Terjadi kesalahan. Silakan coba lagi.");
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    await authClient.signOut();
    router.refresh();
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D09] text-[#F4F7EF]">
      <Navbar />

      <main className="flex-1 mowel-grid-bg flex items-center">
        <div className="max-w-6xl w-full mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Auth Column */}
          <div className="lg:col-span-6 max-w-md w-full space-y-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Masuk ke akunmu.
              </h1>
              <p className="mt-2 text-xs text-[#8E9585]">
                Belum punya akun?{" "}
                <Link
                  href="/signup"
                  className="font-semibold text-[#C5F154] underline underline-offset-4"
                >
                  Daftar gratis
                </Link>
              </p>
            </div>

            {session?.user ? (
              <div className="rounded-2xl border border-[#C5F154]/30 bg-[#121510] p-6 space-y-5">
                <span className="w-9 h-9 rounded-full bg-[#242D14] flex items-center justify-center text-[#C5F154]">
                  <FontAwesomeIcon icon={faCheck} className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="text-lg font-bold text-white">
                    Berhasil masuk.
                  </h2>
                  <p className="mt-1 text-xs text-[#9FA696]">
                    Halo lagi, {session.user.email}. Lanjutkan ke mana?
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <Link
                    href="/user"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-semibold hover:bg-[#d3f774]"
                  >
                    <span>Buka Dashboard</span>
                    <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
                  </Link>
                  <Link
                    href="/user/credits"
                    className="px-4 py-2 rounded-full border border-white/15 bg-[#0B0D09] text-xs font-medium text-white hover:border-white/30"
                  >
                    Isi saldo
                  </Link>
                  <Link
                    href="/dokumentasi"
                    className="px-4 py-2 rounded-full border border-white/15 bg-[#0B0D09] text-xs font-medium text-white hover:border-white/30"
                  >
                    Dokumentasi
                  </Link>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-full border border-white/15 bg-[#0B0D09] text-xs font-medium text-[#D8DFD0] hover:text-white cursor-pointer"
                  >
                    Keluar
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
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

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#D8DFD0]">
                    Password
                  </span>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan password"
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

                {errorMsg && (
                  <p className="text-xs text-[#FB9274]">{errorMsg}</p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full h-11 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-bold inline-flex items-center justify-center gap-2 hover:bg-[#d3f774] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span>{loading ? "Masuk..." : "Masuk"}</span>
                  {!loading && <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />}
                </button>
              </form>
            )}

            <p className="text-[11px] leading-relaxed text-[#6E7566]">
              Dengan masuk, kamu menyetujui{" "}
              <Link
                href="/dokumentasi"
                className="text-[#C6CEC0] underline underline-offset-2"
              >
                syarat layanan
              </Link>{" "}
              dan{" "}
              <Link
                href="/dokumentasi"
                className="text-[#C6CEC0] underline underline-offset-2"
              >
                kebijakan privasi
              </Link>{" "}
              Mowel AI.
            </p>
          </div>

          {/* Right Promo Card */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-[#10130E] p-7 sm:p-9 space-y-8">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-12 -right-12 w-72 h-72 rounded-full blur-[100px] opacity-30"
                style={{ background: "rgba(197, 241, 84, 0.28)" }}
              />

              <div className="relative space-y-3">
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#C5F154] uppercase">
                  API AI. Bayar Pakai Rupiah.
                </p>
                <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-[1.08] text-white">
                  Satu API untuk semua model.
                </h2>
              </div>

              <div className="relative rounded-2xl border border-white/[0.08] bg-[#0B0D09] overflow-hidden">
                <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-white/15" />
                    <span className="w-2 h-2 rounded-full bg-white/15" />
                    <span className="w-2 h-2 rounded-full bg-white/15" />
                  </div>
                  <span className="font-mono text-[11px] text-[#6E7566]">
                    api.mowel.ai/v1
                  </span>
                </div>
                <pre className="p-4 font-mono text-xs leading-relaxed text-[#E4EAD9]">
                  <code>
                    <span className="text-[#C5F154]">$</span> npx @mowel/helper
                    {"\n"}
                    <span className="text-[#8E9585]">
                      ? Pilih coding agent ›
                    </span>{" "}
                    <span className="text-white font-semibold">
                      Claude Code
                    </span>
                    {"\n"}
                    <span className="text-[#C5F154]">✓ Siap dipakai</span>{" "}
                    <span className="inline-block w-1.5 h-3.5 bg-white align-middle" />
                  </code>
                </pre>
              </div>

              <ul className="relative space-y-2.5 text-xs text-[#C6CEC0]">
                {[
                  "Tanpa kartu kredit",
                  "Isi saldo lewat QRIS",
                  "Saldo PAYG tidak hangus",
                ].map((item) => (
                  <li key={item} className="flex items-center gap-2.5">
                    <FontAwesomeIcon
                      icon={faCheck}
                      className="w-3 h-3 text-[#C5F154]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </main>

      <MinimalFooter />
    </div>
  );
}
