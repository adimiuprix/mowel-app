import type { Metadata } from "next";
import { Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
import "./globals.css";
import { MowelProvider } from "@/context/MowelContext";
import { AuthProvider } from "@/components/AuthProvider";

config.autoAddCss = false;

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-jetbrains",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const APP_TITLE = "Mowel AI — API AI. Bayar pakai Rupiah.";
const APP_DESCRIPTION =
  "Pakai Claude, GPT, Gemini, dan model AI lain lewat satu API. Pilih Coding Plan atau isi saldo PAYG lewat QRIS dalam Rupiah.";

export const metadata: Metadata = {
  title: {
    default: APP_TITLE,
    template: "%s · Mowel AI",
  },
  description: APP_DESCRIPTION,
  openGraph: {
    title: APP_TITLE,
    description: APP_DESCRIPTION,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: APP_TITLE,
    description: APP_DESCRIPTION,
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${plusJakartaSans.variable} ${jetbrainsMono.variable} h-full antialiased dark`}
    >
      <body className="min-h-full flex flex-col bg-[#0B0D09] text-[#F4F7EF] selection:bg-[#C5F154] selection:text-[#0B0D09]">
        <MowelProvider>
          <AuthProvider>{children}</AuthProvider>
        </MowelProvider>
      </body>
    </html>
  );
}
