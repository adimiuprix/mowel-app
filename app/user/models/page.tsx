"use client";
import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBan,
  faCheck,
  faMagnifyingGlass,
  faTerminal,
  faSpinner,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import { useMowel } from "@/context/MowelContext";
import { formatCurrency } from "@/lib/mowel-data";

type ModelStatusTab = "available" | "unavailable";

interface ModelData {
  id: string;
  name: string;
  provider: string;
  providerSlug: string;
  providerLogo: string | null;
  providerWebsite: string | null;
  category: string[];
  contextWindow: string;
  maxOutput: string;
  inputs: string[];
  inputIdrPerMillion: number;
  outputIdrPerMillion: number;
  supportsVision: boolean;
  supportsFunction: boolean;
  supportsStreaming: boolean;
  isActive: boolean;
  isAvailable: boolean;
  status: ModelStatusTab;
  statusNote?: string;
}

export default function UserModelsPage() {
  const { currency } = useMowel();
  const [activeTab, setActiveTab] = useState<ModelStatusTab>("available");
  const [searchQuery, setSearchQuery] = useState("");
  const [copiedModelId, setCopiedModelId] = useState<string | null>(null);
  const [models, setModels] = useState<ModelData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch models from API
  useEffect(() => {
    const fetchModels = async () => {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch("/api/user/models?status=all");
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.error || "Failed to fetch models");
        }

        setModels(result.data);
      } catch (err) {
        console.error("Error fetching models:", err);
        setError(err instanceof Error ? err.message : "Failed to load models");
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
  }, []);

  // Filter models by tab
  const sourceList = useMemo(() => {
    return models.filter((model) => model.status === activeTab);
  }, [models, activeTab]);

  // Filter by search query
  const filteredModels = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return sourceList;
    return sourceList.filter(
      (model) =>
        model.name.toLowerCase().includes(q) ||
        model.id.toLowerCase().includes(q) ||
        model.provider.toLowerCase().includes(q) ||
        model.category.some((cat) => cat.toLowerCase().includes(q))
    );
  }, [sourceList, searchQuery]);

  // Count by status
  const availableCount = models.filter((m) => m.status === "available").length;
  const unavailableCount = models.filter(
    (m) => m.status === "unavailable"
  ).length;

  const handleCopyModelId = async (modelId: string) => {
    try {
      await navigator.clipboard.writeText(modelId);
    } catch {
      // Fallback handled by state feedback
    }
    setCopiedModelId(modelId);
    window.setTimeout(() => {
      setCopiedModelId((curr) => (curr === modelId ? null : curr));
    }, 1800);
  };

  return (
    <UserShell
      pageTitle="Model"
      pageSubtitle="Daftar seluruh model AI yang terdaftar di sistem beserta status ketersediaan, spesifikasi context, dan tarif per 1 juta token."
      actionButton={
        <Link
          href="/user/playground"
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors whitespace-nowrap"
        >
          <FontAwesomeIcon icon={faTerminal} className="w-3 h-3" />
          <span>Uji di Playground</span>
        </Link>
      }
    >
      {/* Controls Bar: 2 Status Tabs (Available / Unavailable) + Search */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div
          role="tablist"
          aria-label="Filter status ketersediaan model"
          className="inline-flex items-center gap-1.5 p-1 rounded-xl border border-white/[0.08] bg-[#121510] self-start"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "available"}
            onClick={() => setActiveTab("available")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "available"
                ? "bg-[#C5F154] text-[#0B0D09]"
                : "text-[#9FA696] hover:text-white"
            }`}
          >
            <span>Available</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                activeTab === "available"
                  ? "text-[#0B0D09]/80"
                  : "text-[#6E7566]"
              }`}
            >
              {availableCount}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "unavailable"}
            onClick={() => setActiveTab("unavailable")}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "unavailable"
                ? "bg-[#C5F154] text-[#0B0D09]"
                : "text-[#9FA696] hover:text-white"
            }`}
          >
            <span>Unavailable</span>
            <span
              className={`font-mono text-[11px] tabular-nums ${
                activeTab === "unavailable"
                  ? "text-[#0B0D09]/80"
                  : "text-[#6E7566]"
              }`}
            >
              {unavailableCount}
            </span>
          </button>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <FontAwesomeIcon
              icon={faMagnifyingGlass}
              className="w-3.5 h-3.5 text-[#6E7566] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari nama, ID, provider, atau kategori..."
              aria-label="Cari model"
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-white/10 bg-[#121510] text-xs text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]/60 transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Loading State */}
      {loading && (
        <section className="py-14 text-center space-y-3">
          <FontAwesomeIcon
            icon={faSpinner}
            className="w-8 h-8 text-[#C5F154] animate-spin"
          />
          <p className="text-sm font-bold text-white">Memuat daftar model...</p>
        </section>
      )}

      {/* Error State */}
      {error && !loading && (
        <section className="py-14 px-6 text-center space-y-3">
          <p className="text-sm font-bold text-[#FB9274]">
            Gagal memuat daftar model
          </p>
          <p className="text-xs text-[#8E9585]">{error}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-[#0B0D09] text-xs font-semibold text-white hover:border-white/30 transition-colors cursor-pointer"
          >
            Muat Ulang
          </button>
        </section>
      )}

      {/* Table Section */}
      {!loading && !error && (
        <section className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#6E7566]">
            <span>
              {activeTab === "available"
                ? "Model aktif dan siap dipanggil lewat API atau Playground (klik baris untuk salin Model ID)."
                : "Model sedang maintenance, dinonaktifkan, atau menunggu rilis di gateway."}
            </span>
            <span className="font-mono tabular-nums">
              Harga dalam {currency} · per 1 juta token
            </span>
          </div>
          {/* Table */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#121510] overflow-hidden">
            {filteredModels.length === 0 ? (
              <div className="py-14 px-6 text-center space-y-3">
                <p className="text-sm font-bold text-white">
                  Tidak ada model yang cocok dengan pencarian
                </p>
                <p className="text-xs text-[#8E9585]">
                  Coba kata kunci lain atau bersihkan kolom pencarian.
                </p>
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/15 bg-[#0B0D09] text-xs font-semibold text-white hover:border-white/30 transition-colors cursor-pointer"
                >
                  Reset Pencarian
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[820px]">
                  <thead>
                    <tr className="border-b border-white/[0.07] text-[10px] font-semibold tracking-[0.1em] text-[#6E7566] uppercase">
                      <th className="py-3.5 px-5">Model</th>
                      <th className="py-3.5 px-4">Kategori Input</th>
                      <th className="py-3.5 px-4 text-right">Context Window</th>
                      <th className="py-3.5 px-4 text-right">Output Maks.</th>
                      <th className="py-3.5 px-4 text-right">Harga Input</th>
                      <th className="py-3.5 px-4 text-right">Harga Output</th>
                      <th className="py-3.5 px-5 text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.06] text-xs">
                    {filteredModels.map((model) => {
                      const isCopied = copiedModelId === model.id;
                      const isAvailable = model.status === "available";

                      return (
                        <tr
                          key={model.id}
                          onClick={() => handleCopyModelId(model.id)}
                          title="Klik untuk menyalin Model ID"
                          className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                        >
                          <td className="py-4 px-5">
                            <div className="flex items-center gap-3">
                              {/* Provider Logo */}
                              <div
                                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 bg-white/5 overflow-hidden"
                                style={{
                                  opacity: isAvailable ? 1 : 0.65,
                                }}
                              >
                                {model.providerLogo ? (
                                  <Image
                                    src={model.providerLogo}
                                    alt={`${model.provider} logo`}
                                    width={28}
                                    height={28}
                                    className="w-full h-full object-contain p-1"
                                  />
                                ) : (
                                  <span className="text-[11px] font-extrabold text-white">
                                    {model.provider.charAt(0)}
                                  </span>
                                )}
                              </div>
                              <div>
                                <p className="font-bold text-white">
                                  {model.name}
                                </p>
                                <p className="font-mono text-[11px] text-[#C5F154]">
                                  {isCopied ? "ID tersalin ✓" : model.id}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex flex-wrap gap-1.5 max-w-[200px]">
                              {model.category.map((cat) => (
                                <span
                                  key={cat}
                                  className="px-2 py-0.5 rounded border border-white/[0.08] bg-[#0B0D09] text-[10px] text-[#C6CEC0] capitalize"
                                >
                                  {cat}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="py-4 px-4 text-right font-mono tabular-nums text-[#D8DFD0]">
                            {parseInt(model.contextWindow).toLocaleString()}
                          </td>
                          <td className="py-4 px-4 text-right font-mono tabular-nums text-[#D8DFD0]">
                            {parseInt(model.maxOutput).toLocaleString()}
                          </td>
                          <td className="py-4 px-4 text-right font-semibold tabular-nums text-white">
                            {formatCurrency(
                              model.inputIdrPerMillion,
                              currency
                            )}
                          </td>
                          <td className="py-4 px-4 text-right font-semibold tabular-nums text-white">
                            {formatCurrency(
                              model.outputIdrPerMillion,
                              currency
                            )}
                          </td>
                          <td className="py-4 px-5 text-right whitespace-nowrap">
                            {isAvailable ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6EE7B7]">
                                <FontAwesomeIcon
                                  icon={faCheck}
                                  className="w-2.5 h-2.5"
                                />
                                <span>Available</span>
                              </span>
                            ) : (
                              <div className="inline-flex flex-col items-end gap-0.5">
                                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FB9274]">
                                  <FontAwesomeIcon
                                    icon={faBan}
                                    className="w-2.5 h-2.5"
                                  />
                                  <span>Unavailable</span>
                                </span>
                                {model.statusNote && (
                                  <span className="text-[10px] text-[#8E9585]">
                                    {model.statusNote}
                                  </span>
                                )}
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs text-[#8E9585]">
            <span>
              Menampilkan {filteredModels.length} model pada tab{" "}
              <strong className="text-white">
                {activeTab === "available" ? "Available" : "Unavailable"}
              </strong>
            </span>
            <Link
              href="/model-harga"
              className="inline-flex items-center gap-1.5 font-semibold text-[#C5F154] hover:underline"
            >
              <span>Buka kalkulator estimasi biaya</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
            </Link>
          </div>
        </section>
      )}
    </UserShell>
  );
}
