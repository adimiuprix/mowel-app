"use client";

import { useState, type ReactNode, Suspense } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowLeft,
  faBars,
  faChartLine,
  faCoins,
  faGauge,
  faKey,
  faMicrochip,
  faReceipt,
  faShieldHalved,
  faUsers,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import MowelLogo from "@/components/MowelLogo";

const ADMIN_NAV_ITEMS = [
  { href: "/admin", label: "Dashboard", icon: faGauge },
  { href: "/admin/users", label: "Users", icon: faUsers },
  { href: "/admin/models", label: "Models", icon: faMicrochip },
  { href: "/admin/packages", label: "Token Packages", icon: faCoins },
  { href: "/admin/transactions", label: "Transactions", icon: faReceipt },
  { href: "/admin/api-keys", label: "API Keys", icon: faKey },
  { href: "/admin/analytics", label: "Analytics", icon: faChartLine },
];

function AdminShellContent({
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const renderNavLinks = (onNavigate?: () => void) => (
    <nav aria-label="Menu Admin" className="space-y-1">
      {ADMIN_NAV_ITEMS.map((item) => {
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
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

          {/* Admin Badge */}
          <div className="rounded-xl border border-[#fb7185]/30 bg-[#2d0a12] p-4">
            <div className="flex items-center gap-2 mb-2">
              <FontAwesomeIcon icon={faShieldHalved} className="w-4 h-4 text-[#fb7185]" />
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Admin Panel
              </span>
            </div>
            <p className="text-[11px] text-[#d1d5db]">
              Full system access
            </p>
          </div>

          <div className="space-y-2">
            <p className="px-3 text-[10px] font-semibold tracking-[0.14em] text-[#6E7566] uppercase">
              Management
            </p>
            {renderNavLinks()}
          </div>
        </div>

        {/* Sidebar Bottom */}
        <div className="p-4 border-t border-white/[0.07] space-y-3">
          <Link
            href="/user"
            className="inline-flex items-center justify-center gap-1.5 w-full py-2 rounded-lg border border-white/10 bg-[#121510] text-[#C6CEC0] hover:text-white transition-colors text-xs"
          >
            <FontAwesomeIcon icon={faArrowLeft} className="w-2.5 h-2.5" />
            <span>Kembali ke User</span>
          </Link>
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
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 border-b border-white/[0.07] bg-[#0B0D09]/90 backdrop-blur-md px-5 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Buka menu admin"
              className="lg:hidden w-9 h-9 rounded-lg border border-white/10 bg-[#121510] flex items-center justify-center text-white shrink-0"
            >
              <FontAwesomeIcon icon={faBars} className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 text-xs text-[#6E7566] truncate">
              <Link href="/" className="hover:text-white transition-colors hidden sm:inline">
                Mowel AI
              </Link>
              <span className="hidden sm:inline">/</span>
              <span className="text-[#fb7185] font-semibold">Admin</span>
              <span>/</span>
              <span className="text-white font-semibold truncate">
                {pageTitle}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            {actionButton}
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 px-5 sm:px-8 py-8 max-w-7xl w-full mx-auto space-y-8">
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

export default function AdminShell(props: {
  pageTitle: string;
  pageSubtitle?: string;
  actionButton?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-[#0B0D09] text-[#F4F7EF]">
        <div className="text-center">
          <div className="animate-spin h-12 w-12 border-4 border-[#FDBA74] border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-sm text-[#8E9585]">Loading admin panel...</p>
        </div>
      </div>
    }>
      <AdminShellContent {...props} />
    </Suspense>
  );
}
