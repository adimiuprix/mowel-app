"use client";

import { useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faDownload,
  faMagnifyingGlass,
  faTriangleExclamation,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import { useMowel, type ActivityLogItem } from "@/context/MowelContext";
import { formatCurrency } from "@/lib/mowel-data";

export default function UserActivityPage() {
  const { currency, activityLogs } = useMowel();

  const [query, setQuery] = useState("");
  const [modelFilter, setModelFilter] = useState("Semua");
  const [statusFilter, setStatusFilter] = useState<"all" | "200" | "error">(
    "all"
  );
  const [selectedLog, setSelectedLog] = useState<ActivityLogItem | null>(null);

  const uniqueModels = useMemo(() => {
    const set = new Set(activityLogs.map((l) => l.model));
    return ["Semua", ...Array.from(set)];
  }, [activityLogs]);

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return activityLogs.filter((log) => {
      const matchesModel =
        modelFilter === "Semua" || log.model === modelFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "200" && log.status === 200) ||
        (statusFilter === "error" && log.status !== 200);
      const matchesQuery =
        q.length === 0 ||
        log.id.toLowerCase().includes(q) ||
        log.model.toLowerCase().includes(q) ||
        log.keyName.toLowerCase().includes(q);
      return matchesModel && matchesStatus && matchesQuery;
    });
  }, [activityLogs, modelFilter, statusFilter, query]);

  const totals = useMemo(() => {
    return filteredLogs.reduce(
      (acc, l) => {
        acc.tokensIn += l.tokensIn;
        acc.tokensOut += l.tokensOut;
        acc.costIdr += l.costIdr;
        return acc;
      },
      { tokensIn: 0, tokensOut: 0, costIdr: 0 }
    );
  }, [filteredLogs]);

  const exportCsv = () => {
    const headers = [
      "ID",
      "Waktu",
      "Model",
      "Provider",
      "API Key",
      "Tokens In",
      "Tokens Out",
      "Latency ms",
      "Cost IDR",
      "Status",
    ];
    const rows = filteredLogs.map((l) =>
      [
        l.id,
        `"${l.timestamp}"`,
        l.model,
        l.provider,
        `"${l.keyName}"`,
        l.tokensIn,
        l.tokensOut,
        l.latencyMs,
        l.costIdr,
        l.status,
      ].join(",")
    );
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "mowel-ai-activity.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <UserShell
      pageTitle="Aktivitas & Log"
      pageSubtitle="Inspeksi setiap request generasi API, latensi, cache hit, dan rincian biaya token."
      actionButton={
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors cursor-pointer whitespace-nowrap"
        >
          <FontAwesomeIcon icon={faDownload} className="w-3 h-3" />
          <span>Ekspor CSV</span>
        </button>
      }
    >
      {/* Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-5">
          <p className="text-xs text-[#8E9585]">Request Ditampilkan</p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-white">
            {filteredLogs.length}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-5">
          <p className="text-xs text-[#8E9585]">Total Token (In + Out)</p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-white">
            {(totals.tokensIn + totals.tokensOut).toLocaleString("id-ID")}
          </p>
        </div>
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-5">
          <p className="text-xs text-[#8E9585]">Akumulasi Biaya</p>
          <p className="mt-1.5 text-2xl font-extrabold tabular-nums text-[#C5F154]">
            {formatCurrency(totals.costIdr, currency, { decimalsUsd: 4 })}
          </p>
        </div>
      </section>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="w-3.5 h-3.5 text-[#6E7566] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Cari ID generasi, model, atau key..."
            aria-label="Cari aktivitas"
            className="w-full h-10 pl-9 pr-8 rounded-xl border border-white/10 bg-[#121510] text-xs text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E7566] hover:text-white"
            >
              <FontAwesomeIcon icon={faXmark} className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={modelFilter}
            onChange={(e) => setModelFilter(e.target.value)}
            aria-label="Filter model"
            className="h-10 px-3 rounded-xl border border-white/10 bg-[#121510] text-xs text-white focus:outline-none focus:border-[#C5F154]"
          >
            {uniqueModels.map((m) => (
              <option key={m} value={m}>
                {m === "Semua" ? "Semua Model" : m}
              </option>
            ))}
          </select>

          <div className="inline-flex items-center p-1 rounded-xl bg-[#121510] border border-white/10">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "200", label: "Sukses" },
                { id: "error", label: "Limit/Error" },
              ] as const
            ).map((st) => (
              <button
                key={st.id}
                type="button"
                onClick={() => setStatusFilter(st.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === st.id
                    ? "bg-[#C5F154] text-[#0B0D09] font-bold"
                    : "text-[#8E9585] hover:text-white"
                }`}
              >
                {st.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Activity Logs Table */}
      {filteredLogs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-[#10130E] py-16 px-6 text-center space-y-2">
          <p className="text-sm font-bold text-white">
            Tidak ada log aktivitas ditemukan
          </p>
          <p className="text-xs text-[#6E7566]">
            Coba ubah filter model atau status untuk melihat riwayat request.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[840px]">
              <thead>
                <tr className="border-b border-white/[0.07] text-[10px] font-semibold tracking-[0.1em] text-[#6E7566] uppercase">
                  <th className="py-3.5 px-6">Waktu</th>
                  <th className="py-3.5 px-4">Model &amp; Provider</th>
                  <th className="py-3.5 px-4">API Key</th>
                  <th className="py-3.5 px-4 text-right">Token (In / Out)</th>
                  <th className="py-3.5 px-4 text-right">Latensi</th>
                  <th className="py-3.5 px-4 text-right">Biaya</th>
                  <th className="py-3.5 px-6 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => setSelectedLog(log)}
                    className="hover:bg-white/[0.03] transition-colors cursor-pointer"
                  >
                    <td className="py-3.5 px-6 font-mono text-[11px] text-[#8E9585] whitespace-nowrap">
                      {log.timestamp}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-mono font-semibold text-white">
                        {log.model}
                      </p>
                      <p className="text-[11px] text-[#6E7566]">
                        {log.provider}
                        {log.cached ? " · Cache Hit" : ""}
                      </p>
                    </td>
                    <td className="py-3.5 px-4 text-[#D8DFD0]">
                      {log.keyName}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#D8DFD0]">
                      {log.tokensIn.toLocaleString("id-ID")} /{" "}
                      {log.tokensOut.toLocaleString("id-ID")}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#8E9585]">
                      {(log.latencyMs / 1000).toFixed(2)}s
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-white">
                      {formatCurrency(log.costIdr, currency, {
                        decimalsUsd: 4,
                      })}
                    </td>
                    <td className="py-3.5 px-6 text-right">
                      {log.status === 200 ? (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6EE7B7]">
                          <FontAwesomeIcon
                            icon={faCheck}
                            className="w-2.5 h-2.5"
                          />
                          200 OK
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FDBA74]">
                          <FontAwesomeIcon
                            icon={faTriangleExclamation}
                            className="w-2.5 h-2.5"
                          />
                          {log.status} Limit
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Detail Inspector Modal / Drawer */}
      {selectedLog && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-xs">
          <div className="w-full max-w-md h-full bg-[#0F120D] border-l border-white/10 p-6 overflow-y-auto space-y-6">
            <div className="flex items-start justify-between gap-4 border-b border-white/[0.07] pb-4">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#8E9585] uppercase">
                  Detail Generasi
                </p>
                <h2 className="mt-1 font-mono text-sm font-bold text-[#C5F154]">
                  {selectedLog.id}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setSelectedLog(null)}
                aria-label="Tutup detail"
                className="w-8 h-8 rounded-lg border border-white/10 flex items-center justify-center text-[#8E9585] hover:text-white cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <div className="divide-y divide-white/[0.07] text-xs">
              {[
                { label: "Waktu", value: selectedLog.timestamp },
                { label: "Model", value: selectedLog.model },
                { label: "Upstream Provider", value: selectedLog.provider },
                { label: "API Key", value: selectedLog.keyName },
                {
                  label: "Token Input",
                  value: `${selectedLog.tokensIn.toLocaleString("id-ID")} token`,
                },
                {
                  label: "Token Output",
                  value: `${selectedLog.tokensOut.toLocaleString("id-ID")} token`,
                },
                {
                  label: "Time to First Token (TTFT)",
                  value: `${selectedLog.ttftMs} ms`,
                },
                {
                  label: "Total Latensi",
                  value: `${(selectedLog.latencyMs / 1000).toFixed(2)} detik`,
                },
                {
                  label: "Prompt Cache",
                  value: selectedLog.cached ? "Cache Hit (hemat 75%)" : "Miss",
                },
                { label: "Finish Reason", value: selectedLog.finishReason },
                {
                  label: "Total Biaya",
                  value: formatCurrency(selectedLog.costIdr, currency, {
                    decimalsUsd: 4,
                  }),
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <span className="text-[#8E9585]">{row.label}</span>
                  <span className="font-mono font-semibold text-white text-right">
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </UserShell>
  );
}
