"use client";

import { useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCopy,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import { useMowel } from "@/context/MowelContext";
import { formatCurrency } from "@/lib/mowel-data";

export default function UserSettingsPage() {
  const { user, updateProfileName, currency, setCurrency } = useMowel();

  const [displayName, setDisplayName] = useState(user?.name ?? "Dagor Pratama");
  const [lowBalanceAlert, setLowBalanceAlert] = useState(true);
  const [quotaAlert, setQuotaAlert] = useState(true);
  const [profileSaved, setProfileSaved] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);

  const referralCode = "MOWEL-DAGOR5";
  const referralUrl = `https://mowel.ai/daftar?ref=${referralCode}`;

  const handleSaveProfile = (e: FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) return;
    updateProfileName(displayName.trim());
    setProfileSaved(true);
    window.setTimeout(() => setProfileSaved(false), 2000);
  };

  const copyReferral = async () => {
    try {
      await navigator.clipboard.writeText(referralUrl);
      setCopiedRef(true);
      window.setTimeout(() => setCopiedRef(false), 1600);
    } catch {
      setCopiedRef(false);
    }
  };

  return (
    <UserShell
      pageTitle="Pengaturan Akun"
      pageSubtitle="Kelola profil pengguna, program referral komisi 5%, dan notifikasi batas pemakaian."
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Profile Form */}
        <div className="lg:col-span-6 space-y-6">
          <form
            onSubmit={handleSaveProfile}
            className="rounded-2xl border border-white/[0.08] bg-[#121510] p-6 space-y-5"
          >
            <h2 className="text-base font-bold text-white">Profil Akun</h2>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D8DFD0]">
                Nama Tampilan
              </span>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] text-sm text-white focus:outline-none focus:border-[#C5F154]"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#D8DFD0]">
                Email Terdaftar
              </span>
              <input
                type="email"
                disabled
                value={user?.email ?? "dagor@gmail.com"}
                className="w-full h-11 px-3.5 rounded-xl border border-white/[0.06] bg-[#090B08] text-sm text-[#8E9585] cursor-not-allowed"
              />
            </label>

            <div className="space-y-1.5">
              <span className="text-xs font-semibold text-[#D8DFD0]">
                Mata Uang Tampilan Default
              </span>
              <div className="inline-flex items-center p-1 rounded-xl bg-[#0B0D09] border border-white/10">
                {(["IDR", "USD"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCurrency(c)}
                    className={`px-4 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      currency === c
                        ? "bg-[#C5F154] text-[#0B0D09]"
                        : "text-[#8E9585] hover:text-white"
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-bold hover:bg-[#d3f774] cursor-pointer"
              >
                Simpan Perubahan
              </button>
              {profileSaved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7B7]">
                  <FontAwesomeIcon icon={faCheck} className="w-3 h-3" />
                  Tersimpan
                </span>
              )}
            </div>
          </form>

          {/* Notification Toggles */}
          <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Notifikasi</h2>

            <label className="flex items-start justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-xs font-bold text-white">
                  Peringatan Saldo Rendah
                </p>
                <p className="text-[11px] text-[#8E9585] mt-0.5">
                  Email otomatis saat saldo PAYG di bawah Rp 25.000.
                </p>
              </div>
              <input
                type="checkbox"
                checked={lowBalanceAlert}
                onChange={(e) => setLowBalanceAlert(e.target.checked)}
                className="w-4 h-4 rounded accent-[#C5F154] mt-0.5"
              />
            </label>

            <label className="flex items-start justify-between gap-4 pt-3 border-t border-white/[0.07] cursor-pointer">
              <div>
                <p className="text-xs font-bold text-white">
                  Peringatan Jatah Coding Plan (80%)
                </p>
                <p className="text-[11px] text-[#8E9585] mt-0.5">
                  Beri tahu saat pemakaian jendela 5 jam mendekati batas.
                </p>
              </div>
              <input
                type="checkbox"
                checked={quotaAlert}
                onChange={(e) => setQuotaAlert(e.target.checked)}
                className="w-4 h-4 rounded accent-[#C5F154] mt-0.5"
              />
            </label>
          </div>
        </div>

        {/* Right: Program Referral 5% */}
        <div className="lg:col-span-6 space-y-6">
          <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-6 space-y-5">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#6EE7B7]/15 border border-[#6EE7B7]/30 flex items-center justify-center text-[#6EE7B7]">
                <FontAwesomeIcon icon={faUsers} className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-base font-bold text-white">
                  Program Referral 10%
                </h2>
                <p className="text-xs text-[#8E9585]">
                  Dapatkan bonus komisi 10% dari setiap deposit QRIS dan
                  pembelian plan temanmu.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl border border-white/[0.07] bg-[#0B0D09] p-4">
                <p className="text-[11px] text-[#8E9585]">Teman Bergabung</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                  0
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-[#0B0D09] p-4">
                <p className="text-[11px] text-[#8E9585]">Komisi Terkumpul</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#6EE7B7]">
                  {formatCurrency(0, currency)}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-[#D8DFD0]">
                Tautan Referral Kamu
              </p>
              <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#0B0D09]">
                <code className="font-mono text-xs text-[#C5F154] truncate">
                  {referralUrl}
                </code>
                <button
                  type="button"
                  onClick={copyReferral}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#C5F154] text-[#0B0D09] text-xs font-bold shrink-0 cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={copiedRef ? faCheck : faCopy}
                    className="w-3 h-3"
                  />
                  <span>{copiedRef ? "Disalin" : "Salin"}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </UserShell>
  );
}
