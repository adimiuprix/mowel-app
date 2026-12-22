"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faBars,
  faBolt,
  faCalendarWeek,
  faChevronDown,
  faClock,
  faCode,
  faCube,
  faImage,
  faUser,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import MowelLogo from "./MowelLogo";
import { useMowel } from "@/context/MowelContext";
import { authClient } from "@/lib/auth-client";
import { PRODUCT_LIST, type ProductDefinition } from "@/lib/mowel-data";

function ProductIcon({
  iconKey,
  color,
}: {
  iconKey: ProductDefinition["iconKey"];
  color: string;
}) {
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
      className="w-3.5 h-3.5"
      style={{ color }}
    />
  );
}

export default function Navbar() {
  const pathname = usePathname();
  const { currency, setCurrency } = useMowel();
  const { data: session } = authClient.useSession();
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const user = session?.user;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setProductsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isProdukActive = pathname.startsWith("/produk");

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.06] bg-[#0B0D09]/85 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <MowelLogo />

        {/* Desktop Nav */}
        <nav
          aria-label="Navigasi utama"
          className="hidden md:flex items-center gap-7 text-[13px] font-medium"
        >
          <div ref={dropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setProductsOpen((prev) => !prev)}
              aria-expanded={productsOpen}
              className={`inline-flex items-center gap-1.5 py-5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                isProdukActive
                  ? "text-white border-b-2 border-[#C5F154]"
                  : "text-[#9FA696] hover:text-white"
              }`}
            >
              <span>Produk</span>
              <FontAwesomeIcon
                icon={faChevronDown}
                className={`w-2.5 h-2.5 transition-transform duration-150 ${
                  productsOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {productsOpen && (
              <div className="absolute left-0 top-[calc(100%-2px)] w-[360px] rounded-2xl border border-white/10 bg-[#121510] p-2 shadow-2xl shadow-black/60">
                <div className="grid grid-cols-1 gap-1">
                  {PRODUCT_LIST.map((product) => {
                    const active = pathname === `/produk/${product.slug}`;
                    return (
                      <Link
                        key={product.slug}
                        href={`/produk/${product.slug}`}
                        onClick={() => setProductsOpen(false)}
                        className={`flex items-start gap-3 p-2.5 rounded-xl transition-colors ${
                          active
                            ? "bg-white/[0.07]"
                            : "hover:bg-white/[0.04]"
                        }`}
                      >
                        <span
                          className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border border-white/[0.08]"
                          style={{ backgroundColor: product.accentMuted }}
                        >
                          <ProductIcon
                            iconKey={product.iconKey}
                            color={product.accent}
                          />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[13px] font-semibold text-white">
                            {product.name}
                          </p>
                          <p className="text-[11px] leading-snug text-[#8D9484] mt-0.5">
                            {product.shortDesc}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <Link
            href="/model-harga"
            className={`py-5 transition-colors whitespace-nowrap shrink-0 ${
              pathname === "/model-harga"
                ? "text-white border-b-2 border-[#C5F154]"
                : "text-[#9FA696] hover:text-white"
            }`}
          >
            Model &amp; Harga
          </Link>

          <Link
            href="/deposit"
            className={`py-5 transition-colors whitespace-nowrap shrink-0 ${
              pathname === "/deposit"
                ? "text-white border-b-2 border-[#C5F154]"
                : "text-[#9FA696] hover:text-white"
            }`}
          >
            Deposit
          </Link>

          <Link
            href="/dokumentasi"
            className={`py-5 transition-colors whitespace-nowrap shrink-0 ${
              pathname === "/dokumentasi"
                ? "text-white border-b-2 border-[#C5F154]"
                : "text-[#9FA696] hover:text-white"
            }`}
          >
            Dokumentasi
          </Link>
        </nav>

        {/* Right Controls */}
        <div className="hidden md:flex items-center gap-4 shrink-0">
          {/* Currency Switcher - IDR/USD */}
          <div
            role="group"
            aria-label="Pilih mata uang"
            className="inline-flex items-center p-0.5 rounded-full bg-[#141711] border border-white/10"
          >
            <button
              type="button"
              onClick={() => setCurrency("IDR")}
              className={`px-3 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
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
              className={`px-3 py-1 text-[11px] font-bold rounded-full transition-colors cursor-pointer whitespace-nowrap ${
                currency === "USD"
                  ? "bg-[#C5F154] text-[#0B0D09]"
                  : "text-[#8E9585] hover:text-white"
              }`}
            >
              USD
            </button>
          </div>

          {/* Auth State - Conditional rendering based on user login */}
          {user ? (
            <>
              {/* User logged in - show profile and dashboard */}
              <Link
                href="/user"
                className="inline-flex items-center gap-2 text-[13px] font-medium text-[#D8DFD0] hover:text-white whitespace-nowrap"
              >
                <FontAwesomeIcon
                  icon={faUser}
                  className="w-3.5 h-3.5 text-[#C5F154]"
                />
                <span>{user.name}</span>
              </Link>
              <Link
                href="/user"
                className="inline-flex items-center justify-center px-4 py-2 text-[13px] font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors whitespace-nowrap shrink-0"
              >
                Dashboard
              </Link>
            </>
          ) : (
            <>
              {/* User not logged in - show signin and signup */}
              <Link
                href="/signin"
                className="text-[13px] font-medium text-[#D8DFD0] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                Masuk
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center justify-center px-4 py-2 text-[13px] font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors whitespace-nowrap shrink-0"
              >
                Daftar gratis
              </Link>
            </>
          )}
        </div>

        {/* Mobile Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Tutup menu" : "Buka menu"}
          className="md:hidden w-10 h-10 rounded-lg border border-white/10 bg-[#121510] text-white flex items-center justify-center"
        >
          <FontAwesomeIcon
            icon={mobileOpen ? faXmark : faBars}
            className="w-4 h-4"
          />
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/[0.06] bg-[#0B0D09] px-6 py-5 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#8D9484]">Mata uang</span>
            <div className="inline-flex items-center p-0.5 rounded-full bg-[#141711] border border-white/10">
              <button
                type="button"
                onClick={() => setCurrency("IDR")}
                className={`px-3 py-1 text-xs font-bold rounded-full ${
                  currency === "IDR"
                    ? "bg-[#C5F154] text-[#0B0D09]"
                    : "text-[#8E9585]"
                }`}
              >
                IDR
              </button>
              <button
                type="button"
                onClick={() => setCurrency("USD")}
                className={`px-3 py-1 text-xs font-bold rounded-full ${
                  currency === "USD"
                    ? "bg-[#C5F154] text-[#0B0D09]"
                    : "text-[#8E9585]"
                }`}
              >
                USD
              </button>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-[11px] font-semibold tracking-wider text-[#6E7566] uppercase">
              Produk
            </p>
            <div className="grid grid-cols-2 gap-2">
              {PRODUCT_LIST.map((product) => (
                <Link
                  key={product.slug}
                  href={`/produk/${product.slug}`}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 p-2.5 rounded-lg border border-white/[0.06] bg-[#121510] text-xs font-medium text-white"
                >
                  <ProductIcon
                    iconKey={product.iconKey}
                    color={product.accent}
                  />
                  <span className="truncate">{product.name}</span>
                </Link>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-3 text-sm font-medium text-[#D8DFD0] pt-2 border-t border-white/[0.06]">
            <Link href="/model-harga" onClick={() => setMobileOpen(false)}>
              Model &amp; Harga
            </Link>
            <Link href="/deposit" onClick={() => setMobileOpen(false)}>
              Deposit
            </Link>
            <Link href="/dokumentasi" onClick={() => setMobileOpen(false)}>
              Dokumentasi
            </Link>
            <Link
              href="/user"
              onClick={() => setMobileOpen(false)}
              className="text-[#C5F154] font-semibold"
            >
              Dashboard User
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Link
              href="/signin"
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-center text-sm font-medium rounded-full border border-white/15 text-white"
            >
              Masuk
            </Link>
            <Link
              href={user ? "/user" : "/signup"}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-center text-sm font-semibold rounded-full bg-[#C5F154] text-[#0B0D09]"
            >
              {user ? "Dashboard" : "Daftar gratis"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
