import Link from "next/link";
import MowelLogo from "@/components/MowelLogo";

const FOOTER_PRODUCT_LINKS = [
  { label: "Coding Plan", href: "/#pilih-paket" },
  { label: "Paket Token", href: "/user/credits" },
  { label: "Playground", href: "/user/playground" },
];

export function MinimalFooter() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#0B0D09]">
      <div className="max-w-6xl mx-auto px-6 py-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6E7566]">
        <span>© 2026 Mowel AI.</span>
        <div className="flex items-center gap-6">
          <Link
            href="/dokumentasi"
            className="text-[#8E9585] hover:text-white transition-colors"
          >
            Dokumentasi
          </Link>
          <Link
            href="/model-harga"
            className="text-[#8E9585] hover:text-white transition-colors"
          >
            Model &amp; Harga
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06] bg-[#090B08] overflow-hidden">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <MowelLogo />
            <p className="text-xs leading-relaxed text-[#8E9585] max-w-[260px]">
              Pakai model AI di aplikasi dan coding agent kamu. Pilih Coding
              Plan atau bayar per token, pakai Rupiah.
            </p>
          </div>

          {/* Link Columns */}
          <div className="md:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-8 text-xs">
            <div className="space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E7566] uppercase">
                Produk
              </p>
              <ul className="space-y-2.5 text-[#D8DFD0]">
                {FOOTER_PRODUCT_LINKS.map((product) => (
                  <li key={product.href}>
                    <Link
                      href={product.href}
                      className="hover:text-[#C5F154] transition-colors"
                    >
                      {product.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E7566] uppercase">
                Layanan
              </p>
              <ul className="space-y-2.5 text-[#D8DFD0]">
                <li>
                  <Link
                    href="/model-harga"
                    className="hover:text-[#C5F154] transition-colors"
                  >
                    Model &amp; Harga
                  </Link>
                </li>
                <li>
                  <Link
                    href="/user/credits"
                    className="hover:text-[#C5F154] transition-colors"
                  >
                    Deposit
                  </Link>
                </li>
                <li>
                  <Link
                    href="/signin"
                    className="hover:text-[#C5F154] transition-colors"
                  >
                    Masuk
                  </Link>
                </li>
                <li>
                  <Link
                    href="/signup"
                    className="hover:text-[#C5F154] transition-colors"
                  >
                    Daftar
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E7566] uppercase">
                Pengembang
              </p>
              <ul className="space-y-2.5 text-[#D8DFD0]">
                <li>
                  <Link
                    href="/dokumentasi"
                    className="hover:text-[#C5F154] transition-colors"
                  >
                    Dokumentasi
                  </Link>
                </li>
                <li>
                  <Link
                    href="/dokumentasi#autentikasi"
                    className="hover:text-[#C5F154] transition-colors"
                  >
                    API key
                  </Link>
                </li>
                <li>
                  <Link
                    href="/api/health"
                    className="text-[#8E9585] hover:text-[#C5F154] transition-colors"
                  >
                    Status layanan
                  </Link>
                </li>
              </ul>
            </div>

            <div className="space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.08em] text-[#6E7566] uppercase">
                Bantuan
              </p>
              <ul className="space-y-2.5 text-[#D8DFD0]">
                <li>
                  <a
                    href="mailto:halo@mowel.ai"
                    className="hover:text-[#C5F154] transition-colors"
                  >
                    halo@mowel.ai
                  </a>
                </li>
                <li className="text-[#8E9585]">Senin–Minggu</li>
                <li className="text-[#8E9585]">08.00–22.00 WIB</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Bottom Hairline & Copyright */}
        <div className="mt-14 pt-6 border-t border-white/[0.06] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-[#6E7566]">
          <span>© 2026 Mowel AI.</span>
          <span>API AI dengan pembayaran Rupiah.</span>
        </div>
      </div>

      {/* Clipped Giant Outline Brand Wordmark */}
      <div
        aria-hidden="true"
        className="max-w-6xl mx-auto px-6 -mb-5 sm:-mb-8 overflow-hidden pointer-events-none"
      >
        <p className="mowel-footer-watermark text-[clamp(3.25rem,11.5vw,9.5rem)] font-extrabold tracking-tight leading-[0.84] whitespace-nowrap uppercase">
          MOWEL AI
        </p>
      </div>
    </footer>
  );
}
