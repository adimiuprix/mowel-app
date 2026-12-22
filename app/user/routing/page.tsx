"use client";

import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowDown,
  faArrowUp,
  faCheck,
  faPlus,
  faShieldHalved,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import { useMowel, type RoutingStrategy } from "@/context/MowelContext";
import { AI_MODELS } from "@/lib/mowel-data";

const STRATEGIES: {
  id: RoutingStrategy;
  title: string;
  desc: string;
}[] = [
  {
    id: "balanced",
    title: "Seimbang (Default)",
    desc: "Menyeimbangkan kestabilan uptime, latensi, dan harga token terbaik.",
  },
  {
    id: "price",
    title: "Harga Terendah",
    desc: "Memilih rute upstream dengan tarif input/output paling hemat.",
  },
  {
    id: "latency",
    title: "Latensi Terendah",
    desc: "Memprioritaskan server Asia Tenggara dengan TTFT tercepat.",
  },
  {
    id: "throughput",
    title: "Throughput Tertinggi",
    desc: "Mengoptimalkan token/detik untuk generasi panjang dan coding agent.",
  },
];

export default function UserRoutingPage() {
  const { routing, setRouting } = useMowel();
  const [savedNotice, setSavedNotice] = useState(false);
  const [modelToAdd, setModelToAdd] = useState(AI_MODELS[0].id);

  const triggerSaved = () => {
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2000);
  };

  const moveFallback = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= routing.fallbackChain.length) return;
    const next = [...routing.fallbackChain];
    const [removed] = next.splice(idx, 1);
    next.splice(target, 0, removed);
    setRouting({ ...routing, fallbackChain: next });
    triggerSaved();
  };

  const removeFallback = (modelId: string) => {
    setRouting({
      ...routing,
      fallbackChain: routing.fallbackChain.filter((m) => m !== modelId),
    });
    triggerSaved();
  };

  const addFallback = () => {
    if (routing.fallbackChain.includes(modelToAdd)) return;
    setRouting({
      ...routing,
      fallbackChain: [...routing.fallbackChain, modelToAdd],
    });
    triggerSaved();
  };

  return (
    <UserShell
      pageTitle="Routing & Preset"
      pageSubtitle="Atur strategi pemilihan provider, rantai fallback otomatis, dan kebijakan privasi ZDR ala OpenRouter."
      actionButton={
        savedNotice ? (
          <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-[#121C16] border border-[#6EE7B7]/35 text-xs font-semibold text-[#6EE7B7]">
            <FontAwesomeIcon icon={faCheck} className="w-3 h-3" />
            <span>Tersimpan</span>
          </span>
        ) : undefined
      }
    >
      {/* Routing Strategy */}
      <section className="space-y-4">
        <div>
          <h2 className="text-base font-bold text-white">
            Strategi Routing Bawaan
          </h2>
          <p className="text-xs text-[#8E9585] mt-0.5">
            Menentukan bagaimana Mowel AI memilih endpoint upstream ketika
            ada beberapa penyedia untuk model yang sama.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STRATEGIES.map((st) => {
            const active = routing.strategy === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => {
                  setRouting({ ...routing, strategy: st.id });
                  triggerSaved();
                }}
                className={`text-left rounded-2xl border p-5 space-y-2 transition-colors cursor-pointer ${
                  active
                    ? "border-[#C5F154] bg-[#151A10]"
                    : "border-white/[0.08] bg-[#121510] hover:border-white/20"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">
                    {st.title}
                  </span>
                  {active && (
                    <FontAwesomeIcon
                      icon={faCheck}
                      className="w-3 h-3 text-[#C5F154]"
                    />
                  )}
                </div>
                <p className="text-[11px] leading-relaxed text-[#8E9585]">
                  {st.desc}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* Fallback Chain & Privacy Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Fallback Chain */}
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#121510] p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-white">
                Rantai Fallback Otomatis
              </h2>
              <p className="text-xs text-[#8E9585] mt-0.5">
                Jika model utama mengembalikan 429 atau 503, request diteruskan
                berurutan ke model cadangan.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={routing.fallbackEnabled}
              onClick={() => {
                setRouting({
                  ...routing,
                  fallbackEnabled: !routing.fallbackEnabled,
                });
                triggerSaved();
              }}
              className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                routing.fallbackEnabled ? "bg-[#C5F154]" : "bg-white/15"
              }`}
            >
              <span
                className={`block w-5 h-5 rounded-full bg-[#0B0D09] transition-transform ${
                  routing.fallbackEnabled ? "translate-x-5" : "translate-x-0"
                }`}
              />
            </button>
          </div>

          <div className="space-y-2.5">
            {routing.fallbackChain.map((modelId, idx) => (
              <div
                key={modelId}
                className="px-4 py-3 rounded-xl border border-white/[0.07] bg-[#0B0D09] flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-6 h-6 rounded-full bg-[#C5F154]/15 text-[#C5F154] font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <span className="font-mono text-xs font-medium text-white truncate">
                    {modelId}
                  </span>
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveFallback(idx, -1)}
                    aria-label="Naikkan prioritas"
                    className="w-7 h-7 rounded-lg border border-white/10 text-[#9FA696] hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faArrowUp} className="w-2.5 h-2.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === routing.fallbackChain.length - 1}
                    onClick={() => moveFallback(idx, 1)}
                    aria-label="Turunkan prioritas"
                    className="w-7 h-7 rounded-lg border border-white/10 text-[#9FA696] hover:text-white disabled:opacity-30 cursor-pointer"
                  >
                    <FontAwesomeIcon
                      icon={faArrowDown}
                      className="w-2.5 h-2.5"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFallback(modelId)}
                    aria-label="Hapus dari rantai fallback"
                    className="w-7 h-7 rounded-lg border border-white/10 text-[#FB9274] hover:border-[#FB9274]/40 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faTrash} className="w-2.5 h-2.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2.5 pt-1">
            <select
              value={modelToAdd}
              onChange={(e) => setModelToAdd(e.target.value)}
              aria-label="Pilih model cadangan"
              className="flex-1 h-10 px-3 rounded-xl border border-white/10 bg-[#0B0D09] font-mono text-xs text-white focus:outline-none focus:border-[#C5F154]"
            >
              {AI_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.id}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={addFallback}
              className="inline-flex items-center gap-1.5 px-4 h-10 rounded-xl bg-[#C5F154] text-[#0B0D09] text-xs font-bold hover:bg-[#d3f774] cursor-pointer shrink-0"
            >
              <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
              <span>Tambah</span>
            </button>
          </div>
        </div>

        {/* Right: Privacy & Allowed Providers */}
        <div className="lg:col-span-5 space-y-5">
          <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-6 space-y-5">
            <div className="flex items-center gap-2.5">
              <FontAwesomeIcon
                icon={faShieldHalved}
                className="w-4 h-4 text-[#6EE7B7]"
              />
              <h2 className="text-base font-bold text-white">
                Privasi &amp; Optimasi
              </h2>
            </div>

            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-white">
                  Zero Data Retention (ZDR)
                </p>
                <p className="text-[11px] text-[#8E9585] mt-0.5">
                  Hanya rute ke penyedia yang menjamin prompt tidak disimpan
                  atau dipakai melatih model.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={routing.zeroDataRetention}
                onClick={() => {
                  setRouting({
                    ...routing,
                    zeroDataRetention: !routing.zeroDataRetention,
                  });
                  triggerSaved();
                }}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  routing.zeroDataRetention ? "bg-[#6EE7B7]" : "bg-white/15"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-[#0B0D09] transition-transform ${
                    routing.zeroDataRetention
                      ? "translate-x-5"
                      : "translate-x-0"
                  }`}
                />
              </button>
            </div>

            <div className="flex items-start justify-between gap-4 pt-4 border-t border-white/[0.07]">
              <div>
                <p className="text-xs font-bold text-white">
                  Prompt Caching Otomatis
                </p>
                <p className="text-[11px] text-[#8E9585] mt-0.5">
                  Aktifkan caching konteks untuk coding agent guna menghemat
                  biaya token input berulang.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={routing.promptCaching}
                onClick={() => {
                  setRouting({
                    ...routing,
                    promptCaching: !routing.promptCaching,
                  });
                  triggerSaved();
                }}
                className={`w-11 h-6 rounded-full p-0.5 transition-colors cursor-pointer shrink-0 ${
                  routing.promptCaching ? "bg-[#C5F154]" : "bg-white/15"
                }`}
              >
                <span
                  className={`block w-5 h-5 rounded-full bg-[#0B0D09] transition-transform ${
                    routing.promptCaching ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          </div>

          <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-6 space-y-4">
            <h2 className="text-base font-bold text-white">
              Penyedia Upstream Diizinkan
            </h2>
            <div className="space-y-2.5">
              {Object.entries(routing.allowedProviders).map(
                ([provider, allowed]) => (
                  <label
                    key={provider}
                    className="flex items-center justify-between py-1.5 text-xs cursor-pointer"
                  >
                    <span className="font-medium text-[#D8DFD0]">
                      {provider}
                    </span>
                    <input
                      type="checkbox"
                      checked={allowed}
                      onChange={() => {
                        setRouting({
                          ...routing,
                          allowedProviders: {
                            ...routing.allowedProviders,
                            [provider]: !allowed,
                          },
                        });
                        triggerSaved();
                      }}
                      className="w-4 h-4 rounded accent-[#C5F154]"
                    />
                  </label>
                )
              )}
            </div>
          </div>
        </div>
      </section>
    </UserShell>
  );
}
