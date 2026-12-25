"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faBolt,
  faChartColumn,
  faCheck,
  faCoins,
  faCopy,
  faGaugeHigh,
  faKey,
  faLayerGroup,
  faServer,
  faUsers,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import { useAuth } from "@/components/AuthProvider";
import { useMowel } from "@/context/MowelContext";
import { formatCurrency } from "@/lib/mowel-data";

const BANSOS_POOL_MODELS = [
  { name: "GPT-6.1 Terra", id: "openai/gpt-6.1-terra", tag: "Reasoning" },
  { name: "GPT-6 Luna", id: "openai/gpt-6-luna", tag: "Fast" },
  { name: "DeepSeek V4.1", id: "deepseek/deepseek-v4.1", tag: "Coding" },
  { name: "GLM 5.3", id: "zhipu/glm-5.3", tag: "General" },
  { name: "Llama 4", id: "meta-llama/llama-4", tag: "Open Weight" },
];

const SIMULATED_HOURLY_SLOTS = [
  { hourLabel: "00:00", requests: 2, tokensK: 18 },
  { hourLabel: "01:00", requests: 1, tokensK: 9 },
  { hourLabel: "02:00", requests: 0, tokensK: 0 },
  { hourLabel: "03:00", requests: 0, tokensK: 0 },
  { hourLabel: "04:00", requests: 0, tokensK: 0 },
  { hourLabel: "05:00", requests: 0, tokensK: 0 },
  { hourLabel: "06:00", requests: 3, tokensK: 24 },
  { hourLabel: "07:00", requests: 5, tokensK: 41 },
  { hourLabel: "08:00", requests: 8, tokensK: 72 },
  { hourLabel: "09:00", requests: 14, tokensK: 138 },
  { hourLabel: "10:00", requests: 19, tokensK: 185 },
  { hourLabel: "11:00", requests: 16, tokensK: 150 },
  { hourLabel: "12:00", requests: 11, tokensK: 96 },
  { hourLabel: "13:00", requests: 15, tokensK: 144 },
  { hourLabel: "14:00", requests: 22, tokensK: 210 },
  { hourLabel: "15:00", requests: 18, tokensK: 174 },
  { hourLabel: "16:00", requests: 20, tokensK: 196 },
  { hourLabel: "17:00", requests: 12, tokensK: 112 },
  { hourLabel: "18:00", requests: 7, tokensK: 64 },
  { hourLabel: "19:00", requests: 9, tokensK: 82 },
  { hourLabel: "20:00", requests: 13, tokensK: 121 },
  { hourLabel: "21:00", requests: 10, tokensK: 92 },
  { hourLabel: "22:00", requests: 6, tokensK: 54 },
  { hourLabel: "23:00", requests: 4, tokensK: 36 },
];

const EMPTY_HOURLY_SLOTS = Array.from({ length: 24 }, (_, hour) => ({
  hourLabel: `${String(hour).padStart(2, "0")}:00`,
  requests: 0,
  tokensK: 0,
}));

interface HourlySlot {
  hourLabel: string;
  requests: number;
  tokensK: number;
}

interface UserStats {
  user: {
    id: string;
    email: string;
    name: string | null;
    createdAt: string;
  };
  balance: {
    totalActiveTokens: number;
    totalTopupIdr: number;
    expiresAt: string | null;
  };
  deposits: {
    id: string;
    amountIdr: number;
    paymentMethod: string | null;
    paymentStatus: string;
    createdAt: string;
  }[];
  tokenPackages: {
    count: number;
    totalPurchasedTokens: number;
  };
  apiKeys: {
    total: number;
    active: number;
  };
  usage24h: {
    totalRequests: number;
    inputTokens: number;
    outputTokens: number;
    totalTokens: number;
    totalCostIdr: number;
    avgLatencyMs: number;
  };
  hourly: HourlySlot[];
  providers: string[];
}

function formatTokenCount(tokens: number): string {
  if (!tokens || tokens <= 0) return "0";
  if (tokens >= 1_000_000) {
    return `${(tokens / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (tokens >= 1_000) {
    return `${(tokens / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return tokens.toLocaleString("id-ID");
}

function formatExpiryDate(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "-";
  return d.toISOString().slice(0, 10);
}

export default function UserDashboardPage() {
  const { user, isPending: authPending } = useAuth();
  const { currency } = useMowel();

  const [stats, setStats] = useState<UserStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [chartMode, setChartMode] = useState<"live" | "preview">("live");
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const userId = user?.id;

  useEffect(() => {
    if (authPending || !userId) return;
    const id = userId;
    let cancelled = false;
    const controller = new AbortController();

    async function loadStats() {
      try {
        const res = await fetch(
          `/api/user/stats?userId=${encodeURIComponent(id)}`,
          { cache: "no-store", signal: controller.signal }
        );
        const json = await res.json().catch(() => null);
        if (cancelled) return;

        if (!res.ok) {
          throw new Error(json?.error || "Gagal memuat data dashboard");
        }

        setStats(json as UserStats);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        setError(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat memuat data dashboard"
        );
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void loadStats();

    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [authPending, userId, reloadTick]);

  const retryFetch = () => {
    setLoading(true);
    setError(null);
    setReloadTick((t) => t + 1);
  };

  const simulatedTotals = useMemo(
    () =>
      SIMULATED_HOURLY_SLOTS.reduce(
        (acc, slot) => ({
          requests: acc.requests + slot.requests,
          tokensK: acc.tokensK + slot.tokensK,
        }),
        { requests: 0, tokensK: 0 }
      ),
    []
  );

  const totalTopupIdr = stats?.balance.totalTopupIdr ?? 0;
  const totalActiveTokens = stats?.balance.totalActiveTokens ?? 0;
  const totalPurchasedTokens = stats?.tokenPackages.totalPurchasedTokens ?? 0;
  const quotaPercent =
    totalPurchasedTokens > 0
      ? Math.min(
          100,
          Math.round((totalActiveTokens / totalPurchasedTokens) * 100)
        )
      : 0;
  const remainingTokenLabel = formatTokenCount(totalActiveTokens);
  const expiresAtLabel = formatExpiryDate(stats?.balance.expiresAt ?? null);

  const registeredKeysCount = stats?.apiKeys.total ?? 0;
  const activeKeysCount = stats?.apiKeys.active ?? 0;
  const supportedProviders = stats?.providers?.length
    ? stats.providers
    : [];

  const usage24h = stats?.usage24h;
  const liveRequests = usage24h?.totalRequests ?? 0;
  const liveTokens = usage24h?.totalTokens ?? 0;
  const liveInputTokens = usage24h?.inputTokens ?? 0;
  const liveOutputTokens = usage24h?.outputTokens ?? 0;
  const avgLatencyMs = usage24h?.avgLatencyMs ?? 0;
  const avgLatencyLabel =
    avgLatencyMs > 0 ? `${(avgLatencyMs / 1000).toFixed(2)}s` : "—";
  const avgLatencySpecLabel =
    avgLatencyMs > 0 ? `${(avgLatencyMs / 1000).toFixed(2)} detik` : "—";

  const chartSeries: HourlySlot[] =
    chartMode === "live"
      ? stats?.hourly?.length
        ? stats.hourly
        : EMPTY_HOURLY_SLOTS
      : SIMULATED_HOURLY_SLOTS;

  const maxRequests = Math.max(
    ...chartSeries.map((item) => item.requests),
    1
  );

  const totalChartRequests =
    chartMode === "live" ? liveRequests : simulatedTotals.requests;

  const copyValue = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => {
        setCopiedKey((cur) => (cur === key ? null : cur));
      }, 1500);
    } catch {
      setCopiedKey(null);
    }
  };

  if (authPending) {
    return (
      <UserShell
        pageTitle="Ringkasan"
        pageSubtitle="Detail kuota token, Unlimited Bansos Pool, status API key, referral, dan telemetri aktivitas 24 jam."
      >
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-10 text-center text-sm text-[#8E9585]">
          Memuat data dashboard...
        </div>
      </UserShell>
    );
  }

  if (!userId) {
    return (
      <UserShell
        pageTitle="Ringkasan"
        pageSubtitle="Detail kuota token, Unlimited Bansos Pool, status API key, referral, dan telemetri aktivitas 24 jam."
      >
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-10 text-center space-y-2">
          <p className="text-sm font-bold text-white">Silakan masuk terlebih dahulu</p>
          <p className="text-xs text-[#8E9585]">
            Masuk ke akunmu untuk melihat ringkasan dashboard.
          </p>
          <Link
            href="/signin"
            className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors"
          >
            <span>Masuk</span>
            <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
          </Link>
        </div>
      </UserShell>
    );
  }

  if (loading && !stats) {
    return (
      <UserShell
        pageTitle="Ringkasan"
        pageSubtitle="Detail kuota token, Unlimited Bansos Pool, status API key, referral, dan telemetri aktivitas 24 jam."
      >
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-10 text-center text-sm text-[#8E9585]">
          Memuat data dashboard...
        </div>
      </UserShell>
    );
  }

  if (error && !stats) {
    return (
      <UserShell
        pageTitle="Ringkasan"
        pageSubtitle="Detail kuota token, Unlimited Bansos Pool, status API key, referral, dan telemetri aktivitas 24 jam."
      >
        <div className="rounded-2xl border border-[#fb7185]/30 bg-[#121510] p-10 text-center space-y-3">
          <p className="text-sm font-bold text-white">Gagal memuat data dashboard</p>
          <p className="text-xs text-[#fb7185]">{error}</p>
          <button
            type="button"
            onClick={retryFetch}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors cursor-pointer"
          >
            Coba lagi
          </button>
        </div>
      </UserShell>
    );
  }

  return (
    <UserShell
      pageTitle="Ringkasan"
      pageSubtitle="Detail kuota token, Unlimited Bansos Pool, status API key, referral, dan telemetri aktivitas 24 jam."
    >
      {/* Row 1: 4 Primary KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* 1. Token Quota */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#8E9585]">
                Sisa Kuota Token
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#C5F154]/12 border border-[#C5F154]/25 flex items-center justify-center text-[#C5F154]">
                <FontAwesomeIcon icon={faCoins} className="w-3 h-3" />
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight tabular-nums text-white">
                {remainingTokenLabel}
              </span>
              <span className="text-xs text-[#6E7566]">token tersisa</span>
            </div>

            <div className="h-1.5 rounded-full bg-white/[0.07] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#C5F154] transition-all duration-300"
                style={{ width: `${quotaPercent}%` }}
              />
            </div>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
            <span className="text-[#8E9585] font-mono tabular-nums">
              Aktif s/d {expiresAtLabel}
            </span>
            <Link
              href="/user/credits"
              className="font-semibold text-[#C5F154] hover:underline"
            >
              Isi kuota →
            </Link>
          </div>
        </div>

        {/* 2. Unlimited Bansos Pool */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#8E9585]">
                Unlimited Bansos Pool
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#6EE7B7]/12 border border-[#6EE7B7]/25 flex items-center justify-center text-[#6EE7B7]">
                <FontAwesomeIcon icon={faBolt} className="w-3 h-3" />
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight tabular-nums text-white">
                10
              </span>
              <span className="text-xs text-[#6EE7B7] font-semibold tabular-nums">
                Model · 0.0x kuota
              </span>
            </div>

            <p className="text-[11px] leading-relaxed text-[#8E9585]">
              Pengali penggunaan <span className="font-mono text-white">0.0x</span>{" "}
              — tidak memotong sisa kuota token.
            </p>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
            <span className="text-[#6E7566]">5 model unggulan tampil</span>
            <a
              href="#bansos-pool"
              className="font-semibold text-[#6EE7B7] hover:underline"
            >
              Lihat pool →
            </a>
          </div>
        </div>

        {/* 3. API Keys */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#8E9585]">
                API Keys
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#93C5FD]/12 border border-[#93C5FD]/25 flex items-center justify-center text-[#93C5FD]">
                <FontAwesomeIcon icon={faKey} className="w-3 h-3" />
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight tabular-nums text-white">
                {activeKeysCount}
              </span>
              <span className="text-xs text-[#8E9585] tabular-nums">
                aktif / {registeredKeysCount} terdaftar
              </span>
            </div>

            <p className="text-[11px] text-[#8E9585]">
              Penyedia:{" "}
              <span className="text-white font-medium">
                {supportedProviders.length > 0
                  ? supportedProviders.join(" · ")
                  : "—"}
              </span>
            </p>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
            <span className="text-[#6EE7B7] font-medium">Siap digunakan</span>
            <Link
              href="/user/keys"
              className="font-semibold text-[#93C5FD] hover:underline"
            >
              Kelola key →
            </Link>
          </div>
        </div>

        {/* 4. Aktivitas 24h */}
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-5 flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#8E9585]">
                Aktivitas (24h)
              </span>
              <span className="w-7 h-7 rounded-lg bg-[#FDBA74]/12 border border-[#FDBA74]/25 flex items-center justify-center text-[#FDBA74]">
                <FontAwesomeIcon icon={faChartColumn} className="w-3 h-3" />
              </span>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-3xl font-extrabold tracking-tight tabular-nums text-white">
                {liveRequests}
              </span>
              <span className="text-xs text-[#8E9585]">request (24 jam)</span>
            </div>

            <p className="text-[11px] text-[#8E9585] tabular-nums">
              Latensi rata-rata:{" "}
              <span className="font-mono text-white">{avgLatencyLabel}</span>
            </p>
          </div>

          <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
            <span className="text-[#8E9585] tabular-nums">
              Concurrency: <span className="text-white font-semibold">2 free streams</span>
            </span>
            <Link
              href="/user/activity"
              className="font-semibold text-[#FDBA74] hover:underline"
            >
              Log →
            </Link>
          </div>
        </div>
      </section>

      {/* Row 2: Token Usage Detail & Unlimited Bansos Pool */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Detail Penggunaan & Sisa Token + 24h Telemetry Chart */}
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#121510] p-6 flex flex-col justify-between gap-6">
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-bold text-white">
                  Detail Penggunaan &amp; Sisa Token
                </h2>
                <p className="text-xs text-[#8E9585] mt-0.5">
                  Ringkasan kuota token berbayar, riwayat top-up, dan tren
                  request per jam (24h).
                </p>
              </div>

              <div className="inline-flex items-center p-1 rounded-full bg-[#0B0D09] border border-white/10 self-start">
                <button
                  type="button"
                  onClick={() => setChartMode("live")}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                    chartMode === "live"
                      ? "bg-[#C5F154] text-[#0B0D09] font-bold"
                      : "text-[#8E9585] hover:text-white"
                  }`}
                >
                  Data 24h
                </button>
                <button
                  type="button"
                  onClick={() => setChartMode("preview")}
                  className={`px-3 py-1 rounded-full text-[11px] font-medium transition-colors cursor-pointer ${
                    chartMode === "preview"
                      ? "bg-white/10 text-white"
                      : "text-[#8E9585] hover:text-white"
                  }`}
                >
                  Simulasi Grafik
                </button>
              </div>
            </div>

            {/* 3-Column Proportional Token Breakdown */}
            <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.07] rounded-xl border border-white/[0.07] bg-[#0B0D09]">
              <div className="p-4 space-y-1">
                <p className="text-[11px] text-[#8E9585]">Sisa Token Kuota</p>
                <p className="text-xl font-extrabold font-mono tabular-nums text-white">
                  {remainingTokenLabel}
                </p>
                <p className="text-[11px] text-[#6E7566]">
                  Masa aktif s/d {expiresAtLabel}
                </p>
              </div>

              <div className="p-4 space-y-1">
                <p className="text-[11px] text-[#8E9585]">
                  Pemakaian Token (24h)
                </p>
                <p className="text-xl font-extrabold font-mono tabular-nums text-white">
                  {chartMode === "live"
                    ? formatTokenCount(liveTokens)
                    : formatTokenCount(simulatedTotals.tokensK * 1000)}
                </p>
                <p className="text-[11px] text-[#6E7566] tabular-nums">
                  {chartMode === "live"
                    ? `${formatTokenCount(liveInputTokens)} input · ${formatTokenCount(liveOutputTokens)} output`
                    : `${simulatedTotals.requests} request simulasi`}
                </p>
              </div>

              <div className="p-4 space-y-1">
                <p className="text-[11px] text-[#8E9585]">Total Top-Up</p>
                <p className="text-xl font-extrabold font-mono tabular-nums text-[#C5F154]">
                  {formatCurrency(totalTopupIdr, currency)}
                </p>
                <p className="text-[11px] text-[#6E7566]">
                  Mata uang dasar: IDR
                </p>
              </div>
            </div>

            {/* 24-Hour Request Distribution Chart */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#8E9585]">
                  Distribusi Request per Jam ({chartMode === "live" ? "24h Aktif" : "Simulasi"})
                </span>
                {hoveredHour !== null && chartSeries[hoveredHour] ? (
                  <span className="font-mono text-[#C5F154] tabular-nums">
                    {chartSeries[hoveredHour].hourLabel} ·{" "}
                    {chartSeries[hoveredHour].requests} req ·{" "}
                    {chartSeries[hoveredHour].tokensK}K token
                  </span>
                ) : (
                  <span className="font-mono text-[#6E7566] tabular-nums">
                    {totalChartRequests} total request
                  </span>
                )}
              </div>

              <div className="relative rounded-xl border border-white/[0.06] bg-[#0B0D09] p-4">
                <div
                  className="grid gap-1 items-end h-32 border-b border-white/[0.07]"
                  style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
                >
                  {chartSeries.map((slot, idx) => {
                    const heightPct =
                      slot.requests === 0
                        ? 4
                        : Math.max(10, Math.round((slot.requests / maxRequests) * 100));
                    const isHovered = hoveredHour === idx;
                    return (
                      <button
                        key={slot.hourLabel}
                        type="button"
                        onMouseEnter={() => setHoveredHour(idx)}
                        onMouseLeave={() => setHoveredHour(null)}
                        aria-label={`${slot.hourLabel}: ${slot.requests} request`}
                        className="h-full flex flex-col justify-end cursor-pointer focus:outline-none"
                      >
                        <div
                          className={`w-full rounded-t-xs transition-all duration-150 ${
                            slot.requests === 0
                              ? "bg-white/[0.08]"
                              : isHovered
                                ? "bg-[#C5F154]"
                                : "bg-[#6EE7B7]/70"
                          }`}
                          style={{ height: `${heightPct}%` }}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2 text-[10px] font-mono text-[#6E7566]">
                  <span>00:00</span>
                  <span>06:00</span>
                  <span>12:00</span>
                  <span>18:00</span>
                  <span>23:00</span>
                </div>

                {chartMode === "live" && liveRequests === 0 && (
                  <div className="mt-3 pt-3 border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#8E9585]">
                    <span>
                      Belum ada trafik pada jendela 24 jam. Gunakan model di{" "}
                      <span className="text-[#6EE7B7] font-medium">
                        Unlimited Bansos Pool (0.0x)
                      </span>{" "}
                      atau isi saldo kuota token.
                    </span>
                    <Link
                      href="/dokumentasi"
                      className="font-semibold text-[#C5F154] hover:underline whitespace-nowrap shrink-0"
                    >
                      Panduan API →
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex flex-wrap items-center gap-4 text-[#8E9585]">
              <span>
                Concurrency:{" "}
                <strong className="text-white font-semibold tabular-nums">
                  2 free streams
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Avg Latency:{" "}
                <strong className="font-mono text-white tabular-nums">
                  {avgLatencyLabel}
                </strong>
              </span>
            </div>

            <Link
              href="/user/credits"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5F154] hover:underline"
            >
              <span>Riwayat top-up &amp; tagihan</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
            </Link>
          </div>
        </div>

        {/* Right: Unlimited Bansos Pool Detail */}
        <div
          id="bansos-pool"
          className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#121510] p-6 flex flex-col justify-between gap-5"
        >
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <FontAwesomeIcon
                    icon={faLayerGroup}
                    className="w-3.5 h-3.5 text-[#6EE7B7]"
                  />
                  <h2 className="text-base font-bold text-white">
                    Unlimited Bansos Pool
                  </h2>
                </div>
                <p className="text-xs text-[#8E9585] mt-1">
                  10 model tersedia dengan pengali pemakaian{" "}
                  <span className="font-mono font-semibold text-[#6EE7B7]">
                    0.0x
                  </span>
                  . Cocok saat sisa kuota token 0M.
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md border border-[#6EE7B7]/30 bg-[#121C16] font-mono text-[11px] font-bold text-[#6EE7B7] shrink-0">
                0.0x
              </span>
            </div>

            <div className="divide-y divide-white/[0.06] rounded-xl border border-white/[0.07] bg-[#0B0D09]">
              {BANSOS_POOL_MODELS.map((model) => {
                const isCopied = copiedKey === `pool-${model.id}`;
                return (
                  <div
                    key={model.id}
                    className="px-4 py-3 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {model.name}
                      </p>
                      <p className="font-mono text-[11px] text-[#6E7566] truncate">
                        {model.id} · {model.tag}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span className="font-mono text-[11px] font-semibold text-[#6EE7B7]">
                        0.0x
                      </span>
                      <button
                        type="button"
                        onClick={() => copyValue(`pool-${model.id}`, model.id)}
                        aria-label={`Salin ID ${model.name}`}
                        className="w-7 h-7 rounded-lg border border-white/10 bg-[#141711] text-[#9FA696] hover:text-white inline-flex items-center justify-center cursor-pointer"
                      >
                        <FontAwesomeIcon
                          icon={isCopied ? faCheck : faCopy}
                          className="w-3 h-3"
                        />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 flex items-center justify-between text-xs">
            <span className="text-[#6E7566] tabular-nums">
              Menampilkan 5 dari 10 model pool
            </span>
            <Link
              href="/model-harga"
              className="inline-flex items-center gap-1.5 font-semibold text-[#6EE7B7] hover:underline"
            >
              <span>Semua model</span>
              <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Row 3: Referral + API Keys & Technical Spec */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Referral Card */}
        <div className="lg:col-span-5 rounded-2xl border border-white/[0.08] bg-[#121510] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="w-8 h-8 rounded-lg bg-[#FDBA74]/12 border border-[#FDBA74]/25 flex items-center justify-center text-[#FDBA74]">
                  <FontAwesomeIcon icon={faUsers} className="w-3.5 h-3.5" />
                </span>
                <div>
                  <h2 className="text-base font-bold text-white">
                    Program Referral
                  </h2>
                  <p className="text-[11px] text-[#8E9585]">
                    Ajak teman &amp; dapatkan komisi top-up
                  </p>
                </div>
              </div>

              <span className="font-mono text-xs font-extrabold text-[#FDBA74]">
                +10% Bonus
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-white/[0.07] bg-[#0B0D09] p-4">
                <p className="text-[11px] text-[#8E9585]">Total Teman</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-white">
                  0
                </p>
              </div>
              <div className="rounded-xl border border-white/[0.07] bg-[#0B0D09] p-4">
                <p className="text-[11px] text-[#8E9585]">Persentase Bonus</p>
                <p className="mt-1 text-2xl font-extrabold tabular-nums text-[#FDBA74]">
                  10%
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl border border-white/10 bg-[#0B0D09]">
              <code className="font-mono text-[11px] text-[#C5F154] truncate">
                https://mowel.ai/daftar?ref=MOWEL-DAGOR5
              </code>
              <button
                type="button"
                onClick={() =>
                  copyValue(
                    "ref-link",
                    "https://mowel.ai/daftar?ref=MOWEL-DAGOR5"
                  )
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C5F154] text-[#0B0D09] text-[11px] font-bold shrink-0 cursor-pointer"
              >
                <FontAwesomeIcon
                  icon={copiedKey === "ref-link" ? faCheck : faCopy}
                  className="w-2.5 h-2.5"
                />
                <span>{copiedKey === "ref-link" ? "Disalin" : "Salin"}</span>
              </button>
            </div>
          </div>

          <Link
            href="/user/settings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FDBA74] hover:underline"
          >
            <span>Kelola pengaturan referral</span>
            <FontAwesomeIcon icon={faArrowRight} className="w-2.5 h-2.5" />
          </Link>
        </div>

        {/* Technical Account & Concurrency Specification */}
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#121510] p-6 flex flex-col justify-between gap-5">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <FontAwesomeIcon
                  icon={faServer}
                  className="w-3.5 h-3.5 text-[#93C5FD]"
                />
                <h2 className="text-base font-bold text-white">
                  Spesifikasi Akses, API Keys &amp; Concurrency
                </h2>
              </div>
              <Link
                href="/user/routing"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C5F154] hover:underline"
              >
                <FontAwesomeIcon icon={faGaugeHigh} className="w-3 h-3" />
                <span>Atur Routing</span>
              </Link>
            </div>

            <div className="divide-y divide-white/[0.06] text-xs">
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#8E9585]">API Key Terdaftar &amp; Aktif</span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  {registeredKeysCount} terdaftar · {activeKeysCount} aktif
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#8E9585]">Penyedia Didukung</span>
                <span className="font-semibold text-white">
                  {supportedProviders.length > 0
                    ? supportedProviders.join(" · ")
                    : "—"}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#8E9585]">Concurrency Stream</span>
                <span className="font-mono font-semibold tabular-nums text-[#6EE7B7]">
                  2 free streams
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#8E9585]">
                  Latensi Rata-rata (Periode 24h)
                </span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  {avgLatencySpecLabel}
                </span>
              </div>
              <div className="py-3 flex items-center justify-between gap-4">
                <span className="text-[#8E9585]">Masa Aktif Kuota Token</span>
                <span className="font-mono font-semibold tabular-nums text-white">
                  {expiresAtLabel}
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-xl border border-white/[0.07] bg-[#0B0D09]">
            <div className="min-w-0">
              <span className="text-[11px] text-[#6E7566] mr-2">Base URL</span>
              <code className="font-mono text-xs text-[#C5F154]">
                https://api.mowel.ai/v1
              </code>
            </div>
            <button
              type="button"
              onClick={() =>
                copyValue("spec-base", "https://api.mowel.ai/v1")
              }
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-white/10 bg-[#141711] text-[11px] text-white shrink-0 cursor-pointer"
            >
              <FontAwesomeIcon
                icon={copiedKey === "spec-base" ? faCheck : faCopy}
                className="w-2.5 h-2.5"
              />
              <span>{copiedKey === "spec-base" ? "Disalin" : "Salin"}</span>
            </button>
          </div>
        </div>
      </section>
    </UserShell>
  );
}
