"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faCopy } from "@fortawesome/free-solid-svg-icons";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const DOC_NAV = [
  { id: "mulai-cepat", num: "01", label: "Mulai cepat" },
  { id: "autentikasi", num: "02", label: "Autentikasi" },
  { id: "kirim-request", num: "03", label: "Kirim request" },
  { id: "pilih-model", num: "04", label: "Pilih model" },
  { id: "mowel-helper", num: "05", label: "Mowel Helper" },
  { id: "penanganan-error", num: "06", label: "Penanganan error" },
];

export default function DokumentasiPage() {
  const [activeDoc, setActiveDoc] = useState("mulai-cepat");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copySnippet = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1600);
    } catch {
      setCopiedKey(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0B0D09] text-[#F4F7EF]">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-white/[0.06] mowel-grid-bg">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-0 w-[560px] h-[420px] rounded-full blur-[140px] opacity-30"
            style={{ background: "rgba(197, 241, 84, 0.16)" }}
          />

          <div className="relative max-w-6xl mx-auto px-6 py-16 flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-xl space-y-4">
              <div className="flex items-center gap-3 text-[11px] font-semibold tracking-[0.14em] text-[#8E9585] uppercase">
                <span className="w-6 h-px bg-[#C5F154]" />
                <span>Dokumentasi</span>
              </div>

              <h1 className="text-[clamp(2.4rem,4.4vw,3.5rem)] font-extrabold tracking-tight leading-[1.06] text-white">
                Mulai dari{" "}
                <span className="text-[#6EE7B7]">satu request.</span>
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed text-[#9FA696]">
                API-nya memakai format OpenAI. Isi base URL, API key, dan ID
                model, lalu sambungkan ke aplikasi atau coding agent kamu.
              </p>
            </div>

            <div className="inline-flex items-center gap-3 px-4 py-2.5 rounded-full border border-white/10 bg-[#121510]/90 shrink-0">
              <span className="font-mono text-xs text-[#C5F154]">
                api.mowel.ai/v1
              </span>
              <button
                type="button"
                onClick={() =>
                  copySnippet("base-pill", "https://api.mowel.ai/v1")
                }
                className="px-3 py-1 rounded-full border border-white/15 bg-[#191D15] text-[11px] font-semibold text-white hover:border-white/30 cursor-pointer"
              >
                {copiedKey === "base-pill" ? "Disalin" : "Salin"}
              </button>
            </div>
          </div>
        </section>

        {/* Docs Sidebar + Content */}
        <section className="max-w-6xl mx-auto px-6 py-14 grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Left Sticky TOC */}
          <aside className="lg:col-span-3">
            <div className="lg:sticky lg:top-24 space-y-3">
              <p className="text-[10px] font-semibold tracking-[0.14em] text-[#6E7566] uppercase px-3">
                Di Dokumentasi Ini
              </p>
              <nav aria-label="Daftar isi dokumentasi" className="space-y-1">
                {DOC_NAV.map((item) => {
                  const isActive = activeDoc === item.id;
                  return (
                    <a
                      key={item.id}
                      href={`#${item.id}`}
                      onClick={() => setActiveDoc(item.id)}
                      className={`flex items-center gap-3 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                        isActive
                          ? "bg-[#141811] text-white border border-white/[0.08]"
                          : "text-[#8E9585] hover:text-white"
                      }`}
                    >
                      <span
                        className={`font-mono text-[11px] ${
                          isActive ? "text-[#C5F154]" : "text-[#6E7566]"
                        }`}
                      >
                        {item.num}
                      </span>
                      <span>{item.label}</span>
                    </a>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Right Doc Sections */}
          <div className="lg:col-span-9 space-y-14">
            {/* 01 Mulai cepat */}
            <article id="mulai-cepat" className="space-y-5 scroll-mt-24">
              <div>
                <h2 className="text-2xl font-extrabold tracking-tight text-white">
                  Mulai cepat
                </h2>
                <p className="mt-1.5 text-sm text-[#9FA696]">
                  Tiga langkah dari akun baru sampai respons pertama.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    num: "01",
                    color: "#C5F154",
                    title: "Buat API key",
                    desc: "Buat key di dashboard setelah masuk.",
                  },
                  {
                    num: "02",
                    color: "#6EE7B7",
                    title: "Pilih model",
                    desc: "Salin ID model dari katalog.",
                  },
                  {
                    num: "03",
                    color: "#FDBA74",
                    title: "Kirim request",
                    desc: "Arahkan SDK OpenAI ke base URL Mowel AI.",
                  },
                ].map((step) => (
                  <div
                    key={step.num}
                    className="rounded-2xl border border-white/[0.07] bg-[#121510] p-5 space-y-3"
                  >
                    <span
                      className="inline-flex items-center justify-center w-7 h-7 rounded-full text-[11px] font-extrabold text-[#0B0D09]"
                      style={{ backgroundColor: step.color }}
                    >
                      {step.num}
                    </span>
                    <h3 className="text-sm font-bold text-white">
                      {step.title}
                    </h3>
                    <p className="text-xs text-[#8E9585]">{step.desc}</p>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-white/[0.07] bg-[#121510] p-5 flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] text-[#6E7566]">Base URL</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-[#C5F154]">
                    https://api.mowel.ai/v1
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    copySnippet("base-box", "https://api.mowel.ai/v1")
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/10 bg-[#0B0D09] text-xs text-[#D8DFD0] hover:text-white cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={copiedKey === "base-box" ? faCheck : faCopy}
                    className="w-3 h-3"
                  />
                  <span>{copiedKey === "base-box" ? "Disalin" : "Salin"}</span>
                </button>
              </div>
            </article>

            {/* 02 Autentikasi */}
            <article
              id="autentikasi"
              className="space-y-4 pt-8 border-t border-white/[0.06] scroll-mt-24"
            >
              <h2 className="text-xl font-extrabold tracking-tight text-white">
                02. Autentikasi
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-[#9FA696]">
                Sertakan header <code className="font-mono text-[#C5F154]">Authorization: Bearer $MOWEL_API_KEY</code> pada setiap permintaan HTTP. Jangan pernah menyertakan API key langsung di kode sisi klien.
              </p>
              <div className="rounded-2xl border border-white/[0.07] bg-[#0D100B] p-4 font-mono text-xs text-[#E4EAD9] overflow-x-auto">
                Authorization: Bearer mowel_live_9f4a21c8e7b3...
              </div>
            </article>

            {/* 03 Kirim request */}
            <article
              id="kirim-request"
              className="space-y-4 pt-8 border-t border-white/[0.06] scroll-mt-24"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-extrabold tracking-tight text-white">
                  03. Kirim request
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    copySnippet(
                      "req-snippet",
                      `curl https://api.mowel.ai/v1/chat/completions \\\n  -H "Authorization: Bearer $MOWEL_API_KEY" \\\n  -H "Content-Type: application/json" \\\n  -d '{"model":"claude-sonnet-4-5","messages":[{"role":"user","content":"Halo!"}]}'`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md border border-white/10 bg-[#121510] text-xs text-[#D8DFD0] cursor-pointer"
                >
                  <FontAwesomeIcon
                    icon={copiedKey === "req-snippet" ? faCheck : faCopy}
                    className="w-3 h-3"
                  />
                  <span>
                    {copiedKey === "req-snippet" ? "Disalin" : "Salin"}
                  </span>
                </button>
              </div>
              <pre className="rounded-2xl border border-white/[0.07] bg-[#0D100B] p-5 font-mono text-xs leading-relaxed text-[#E4EAD9] overflow-x-auto">
                <code>{`curl https://api.mowel.ai/v1/chat/completions \\
  -H "Authorization: Bearer $MOWEL_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "claude-sonnet-4-5",
    "messages": [{"role": "user", "content": "Halo!"}]
  }'`}</code>
              </pre>
            </article>

            {/* 04 Pilih model */}
            <article
              id="pilih-model"
              className="space-y-4 pt-8 border-t border-white/[0.06] scroll-mt-24"
            >
              <h2 className="text-xl font-extrabold tracking-tight text-white">
                04. Pilih model
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-[#9FA696]">
                Gunakan ID model resmi dari katalog seperti{" "}
                <code className="font-mono text-[#C5F154]">
                  claude-sonnet-4-5
                </code>
                ,{" "}
                <code className="font-mono text-[#6EE7B7]">
                  openai/gpt-5-2
                </code>
                , atau{" "}
                <code className="font-mono text-[#FDBA74]">
                  google/gemini-3-pro
                </code>
                .
              </p>
            </article>

            {/* 05 Mowel Helper */}
            <article
              id="mowel-helper"
              className="space-y-4 pt-8 border-t border-white/[0.06] scroll-mt-24"
            >
              <h2 className="text-xl font-extrabold tracking-tight text-white">
                05. Mowel Helper
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed text-[#9FA696]">
                Hubungkan Claude Code, Codex, OpenCode, atau Cline secara
                otomatis lewat satu perintah terminal:
              </p>
              <pre className="rounded-2xl border border-white/[0.07] bg-[#0D100B] p-5 font-mono text-xs text-[#C5F154] overflow-x-auto">
                <code>npx @mowel/helper</code>
              </pre>
            </article>

            {/* 06 Penanganan error */}
            <article
              id="penanganan-error"
              className="space-y-4 pt-8 border-t border-white/[0.06] scroll-mt-24"
            >
              <h2 className="text-xl font-extrabold tracking-tight text-white">
                06. Penanganan error
              </h2>
              <div className="rounded-2xl border border-white/[0.07] bg-[#121510] divide-y divide-white/[0.06] text-xs">
                {[
                  {
                    code: "401 Unauthorized",
                    desc: "API key tidak valid atau sudah dicabut.",
                  },
                  {
                    code: "402 Payment Required",
                    desc: "Saldo PAYG habis atau jatah paket sudah mencapai batas.",
                  },
                  {
                    code: "429 Too Many Requests",
                    desc: "Batas request per jendela 5 jam tercapai.",
                  },
                ].map((err) => (
                  <div
                    key={err.code}
                    className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <span className="font-mono font-semibold text-[#FB9274]">
                      {err.code}
                    </span>
                    <span className="text-[#9FA696]">{err.desc}</span>
                  </div>
                ))}
              </div>
            </article>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
