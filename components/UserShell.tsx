"use client";

import { useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faBars,
  faChartColumn,
  faCircleQuestion,
  faClockRotateLeft,
  faGauge,
  faGear,
  faKey,
  faMicrochip,
  faPlus,
  faRightFromBracket,
  faRoute,
  faTerminal,
  faWallet,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import MowelLogo from "@/components/MowelLogo";
import { useMowel } from "@/context/MowelContext";
import { formatCurrency } from "@/lib/mowel-data";

const USER_NAV_ITEMS = [
  { href: "/user", label: "Ringkasan", icon: faGauge },
  { href: "/user/models", label: "Model", icon: faMicrochip },
  { href: "/user/playground", label: "Playground", icon: faTerminal },
  { href: "/user/keys", label: "API Keys", icon: faKey },
  { href: "/user/activity", label: "Aktivitas & Log", icon: faChartColumn },
  { href: "/user/credits", label: "Kredit & Tagihan", icon: faWallet },
  { href: "/user/routing", label: "Routing & Preset", icon: faRoute },
  { href: "/user/settings", label: "Pengaturan Akun", icon: faGear },
  { href: "/user/faq", label: "FAQ", icon: faCircleQuestion },
];

export default function UserShell({
  pageTitle,
  pageSubtitle,
  actionButton,
  children,
}: {
  pageTitle: string;
  pageSubtitle?: string;
  actionButton?: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const { currency, setCurrency, balanceIdr, user, logoutUser } = useMowel();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const initials = (user?.name ?? "Mowel User")
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Menu Konsol User" className="space-y-1">
      {USER_NAV_ITEMS.map((item) => {
        const active =
          item.href === "/user"
            ? pathname === "/user"
            : pathname.startsWith(item.href);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition-colors whitespace-nowrap ${
              active
                ? "bg-[#171C12] text-[#C5F154] border border-[#C5F154]/25"
                : "text-[#9FA696] hover:text-white hover:bg-white/[0.04] border border-transparent"
            }`}
          >
            <FontAwesomeIcon
              icon={item.icon}
              className={`w-3.5 h-3.5 shrink-0 ${
                active ? "text-[#C5F154]" : "text-[#6E7566]"
              }`}
            />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen flex bg-[#0B0D09] text-[#F4F7EF]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-[260px] shrink-0 flex-col justify-between border-r border-white/[0.07] bg-[#090B08] sticky top-0 h-screen">
        <div className="p-5 space-y-7">
          <div className="px-1">
            <MowelLogo />
          </div>

          {/* Quick Balance Card */}
          <div className="rounded-xl border border-white/[0.07] bg-[#121510] p-4 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#8E9585]">
              <span>Saldo PAYG</span>
              <Link
                href="/user/credits"
                className="text-[#C5F154] font-semibold hover:underline"
              >
                Isi saldo
              </Link>
            </div>
            <p className="text-lg font-extrabold tabular-nums text-white">
              {formatCurrency(balanceIdr, currency)}
            </p>
            <div className="text-[11px] text-[#6E7566]">
              Plan: <span className="text-[#D8DFD0] font-medium">Pro Coding Plan</span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="px-3 text-[10px] font-semibold tracking-[0.14em] text-[#6E7566] uppercase">
              Manajemen
            </p>
            {renderNavLinks()}
          </div>
        </div>

        {/* Sidebar Bottom Account Footer */}
        <div className="p-4 border-t border-white/[0.07] space-y-3">
          <div className="flex items-center gap-3 px-2">
            <span className="w-8 h-8 rounded-lg bg-[#C5F154]/15 border border-[#C5F154]/30 flex items-center justify-center text-xs font-extrabold text-[#C5F154] shrink-0">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {user?.name ?? "Tamu"}
              </p>
              <p className="text-[11px] text-[#6E7566] truncate">
                {user?.email ?? "Belum masuk"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <Link
              href="/"
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-white/10 bg-[#121510] text-[#C6CEC0] hover:text-white transition-colors"
            >
              <FontAwesomeIcon icon={faArrowLeft} className="w-2.5 h-2.5" />
              <span>Beranda</span>
            </Link>
            <Link
              href="/signin"
              onClick={() => logoutUser()}
              className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg border border-white/10 bg-[#121510] text-[#C6CEC0] hover:text-white transition-colors"
            >
              <FontAwesomeIcon
                icon={faRightFromBracket}
                className="w-2.5 h-2.5"
              />
              <span>Keluar</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative w-[270px] max-w-[85vw] h-full bg-[#090B08] border-r border-white/10 p-5 flex flex-col justify-between z-10">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <MowelLogo />
                <button
                  type="button"
                  onClick={() => setSidebarOpen(false)}
                  aria-label="Tutup sidebar"
                  className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-[#9FA696]"
                >
                  <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
                </button>
              </div>
              {renderNavLinks(() => setSidebarOpen(false))}
            </div>

            <div className="pt-4 border-t border-white/[0.07] space-y-2 text-xs">
              <Link
                href="/"
                onClick={() => setSidebarOpen(false)}
                className="block py-2 text-[#9FA696] hover:text-white"
              >
                ← Kembali ke Beranda
              </Link>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Workspace Top Bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-white/[0.07] bg-[#0B0D09]/90 backdrop-blur-md px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu konsol"
              className="lg:hidden w-9 h-9 rounded-lg border border-white/10 bg-[#121510] flex items-center justify-center text-white shrink-0"
            >
              <FontAwesomeIcon icon={faBars} className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#6E7566] truncate">
              <Link href="/" className="hover:text-white transition-colors hidden sm:inline">
                Mowel AI
              </Link>
              <span className="hidden sm:inline">/</span>
              <Link href="/user" className="hover:text-white transition-colors">
                User
              </Link>
              <span>/</span>
              <span className="text-white font-semibold truncate">
                {pageTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {/* Currency Switcher */}
            <div
              role="group"
              aria-label="Pilih mata uang"
              className="inline-flex items-center p-0.5 rounded-full bg-[#141711] border border-white/10"
            >
              <button
                type="button"
                onClick={() => setCurrency("IDR")}
                className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer ${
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
                className={`px-2.5 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer ${
                  currency === "USD"
                    ? "bg-[#C5F154] text-[#0B0D09]"
                    : "text-[#8E9585] hover:text-white"
                }`}
              >
                USD
              </button>
            </div>

            <Link
              href="/user/activity"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full border border-white/10 bg-[#121510] text-[#D8DFD0] hover:border-white/25 transition-colors whitespace-nowrap"
            >
              <FontAwesomeIcon icon={faClockRotateLeft} className="w-3 h-3" />
              <span>Log</span>
            </Link>

            {actionButton ?? (
              <Link
                href="/user/credits"
                className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors whitespace-nowrap"
              >
                <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
                <span>Isi Kredit</span>
              </Link>
            )}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-5 sm:px-8 py-8 max-w-6xl w-full mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-white/[0.06] pb-6">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="mt-1.5 text-xs sm:text-sm text-[#8E9585]">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          {children}
        </main>
      </div>
    </div>
  );
}
