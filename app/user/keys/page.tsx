"use client";

import { useMemo, useState, type FormEvent } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faCopy,
  faKey,
  faMagnifyingGlass,
  faPause,
  faPen,
  faPlay,
  faPlus,
  faTrash,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import { useMowel, type ApiKeyItem } from "@/context/MowelContext";
import { formatCurrency } from "@/lib/mowel-data";

export default function UserApiKeysPage() {
  const {
    currency,
    apiKeys,
    createApiKey,
    toggleApiKey,
    updateApiKeyLimit,
    deleteApiKey,
  } = useMowel();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">(
    "all"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create Key Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyUnlimited, setNewKeyUnlimited] = useState(false);
  const [newKeyLimitIdr, setNewKeyLimitIdr] = useState("150000");
  const [createdRawKey, setCreatedRawKey] = useState<string | null>(null);

  // Edit Limit Modal state
  const [editingKey, setEditingKey] = useState<ApiKeyItem | null>(null);
  const [editUnlimited, setEditUnlimited] = useState(false);
  const [editLimitIdr, setEditLimitIdr] = useState("150000");

  // Confirm delete ID
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredKeys = useMemo(() => {
    const q = search.trim().toLowerCase();
    return apiKeys.filter((k) => {
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && k.active) ||
        (statusFilter === "paused" && !k.active);
      const matchesQuery =
        q.length === 0 ||
        k.name.toLowerCase().includes(q) ||
        k.prefix.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [apiKeys, search, statusFilter]);

  const copyText = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === id ? null : cur));
      }, 1600);
    } catch {
      setCopiedId(null);
    }
  };

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim()) return;
    const limit = newKeyUnlimited
      ? null
      : Math.max(10000, Number(newKeyLimitIdr.replace(/\D/g, "")) || 100000);
    const { rawKey } = createApiKey({
      name: newKeyName.trim(),
      limitIdr: limit,
    });
    setCreatedRawKey(rawKey);
    setNewKeyName("");
  };

  const handleOpenEdit = (item: ApiKeyItem) => {
    setEditingKey(item);
    setEditUnlimited(item.limitIdr === null);
    setEditLimitIdr(String(item.limitIdr ?? 150000));
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    if (!editingKey) return;
    const limit = editUnlimited
      ? null
      : Math.max(10000, Number(editLimitIdr.replace(/\D/g, "")) || 100000);
    updateApiKeyLimit(editingKey.id, limit);
    setEditingKey(null);
  };

  return (
    <UserShell
      pageTitle="API Keys"
      pageSubtitle="Buat, atur batas kredit per key, nonaktifkan sementara, atau cabut API key seperti di OpenRouter."
      actionButton={
        <button
          type="button"
          onClick={() => {
            setCreatedRawKey(null);
            setCreateOpen(true);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-1.5 text-xs font-semibold rounded-full bg-[#C5F154] text-[#0B0D09] hover:bg-[#d3f774] transition-colors cursor-pointer whitespace-nowrap"
        >
          <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
          <span>Buat API Key</span>
        </button>
      }
    >
      {/* Newly Created Raw Key Banner */}
      {createdRawKey && (
        <div className="rounded-2xl border border-[#C5F154]/40 bg-[#151B0E] p-5 space-y-3">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-white">
                API key baru berhasil dibuat
              </p>
              <p className="text-xs text-[#9FA696] mt-0.5">
                Salin secret key ini sekarang. Demi keamanan, key lengkap tidak
                akan ditampilkan lagi setelah ditutup.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setCreatedRawKey(null)}
              aria-label="Tutup banner"
              className="text-[#8E9585] hover:text-white cursor-pointer"
            >
              <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-xl border border-white/10 bg-[#0B0D09]">
            <code className="font-mono text-xs text-[#C5F154] break-all">
              {createdRawKey}
            </code>
            <button
              type="button"
              onClick={() => copyText("raw-created", createdRawKey)}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#C5F154] text-[#0B0D09] text-xs font-bold shrink-0 cursor-pointer"
            >
              <FontAwesomeIcon
                icon={copiedId === "raw-created" ? faCheck : faCopy}
                className="w-3 h-3"
              />
              <span>
                {copiedId === "raw-created" ? "Disalin" : "Salin Key"}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Search & Filter Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-sm">
          <FontAwesomeIcon
            icon={faMagnifyingGlass}
            className="w-3.5 h-3.5 text-[#6E7566] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama atau prefix key..."
            aria-label="Cari API key"
            className="w-full h-10 pl-9 pr-8 rounded-xl border border-white/10 bg-[#121510] text-xs text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              aria-label="Hapus pencarian"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E7566] hover:text-white"
            >
              <FontAwesomeIcon icon={faXmark} className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-xl bg-[#121510] border border-white/10">
            {(
              [
                { id: "all", label: "Semua" },
                { id: "active", label: "Aktif" },
                { id: "paused", label: "Nonaktif" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setStatusFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  statusFilter === tab.id
                    ? "bg-[#C5F154] text-[#0B0D09] font-bold"
                    : "text-[#8E9585] hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              setCreatedRawKey(null);
              setCreateOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#C5F154] text-[#0B0D09] text-xs font-bold hover:bg-[#d3f774] cursor-pointer whitespace-nowrap"
          >
            <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
            <span>Buat Key</span>
          </button>
        </div>
      </div>

      {/* Keys Table or Empty State */}
      {filteredKeys.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/12 bg-[#10130E] py-16 px-6 text-center space-y-3">
          <span className="w-10 h-10 mx-auto rounded-xl border border-white/10 bg-[#141711] flex items-center justify-center text-[#8E9585]">
            <FontAwesomeIcon icon={faKey} className="w-4 h-4" />
          </span>
          <p className="text-sm font-bold text-white">
            Tidak ada API key yang cocok
          </p>
          <p className="text-xs text-[#6E7566]">
            Ubah filter pencarian atau buat API key baru untuk aplikasi atau
            coding agent kamu.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setCreateOpen(true);
            }}
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-bold cursor-pointer"
          >
            <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
            <span>Buat API Key Baru</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-white/[0.07] text-[10px] font-semibold tracking-[0.1em] text-[#6E7566] uppercase">
                  <th className="py-3.5 px-6">Nama &amp; Prefix</th>
                  <th className="py-3.5 px-4 text-right">Pemakaian</th>
                  <th className="py-3.5 px-4 text-right">Batas Kredit</th>
                  <th className="py-3.5 px-4">Terakhir Dipakai</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {filteredKeys.map((item) => {
                  const pct =
                    item.limitIdr && item.limitIdr > 0
                      ? Math.min(
                          100,
                          Math.round((item.spentIdr / item.limitIdr) * 100)
                        )
                      : 0;
                  return (
                    <tr key={item.id} className="hover:bg-white/[0.025]">
                      <td className="py-4 px-6">
                        <p className="font-bold text-white">{item.name}</p>
                        <div className="mt-1 inline-flex items-center gap-2">
                          <code className="font-mono text-[11px] text-[#8E9585]">
                            {item.prefix}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyText(item.id, item.prefix)}
                            aria-label={`Salin prefix ${item.name}`}
                            className="text-[#6E7566] hover:text-white cursor-pointer"
                          >
                            <FontAwesomeIcon
                              icon={copiedId === item.id ? faCheck : faCopy}
                              className="w-3 h-3"
                            />
                          </button>
                        </div>
                      </td>

                      <td className="py-4 px-4 text-right">
                        <span className="font-mono font-semibold tabular-nums text-white">
                          {formatCurrency(item.spentIdr, currency)}
                        </span>
                        {item.limitIdr !== null && (
                          <div className="mt-1.5 ml-auto w-24 h-1 rounded-full bg-white/[0.07] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#C5F154]"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right font-mono tabular-nums text-[#D8DFD0]">
                        {item.limitIdr === null
                          ? "Tak terbatas"
                          : formatCurrency(item.limitIdr, currency)}
                      </td>

                      <td className="py-4 px-4 text-[#8E9585]">
                        {item.lastUsed}
                      </td>

                      <td className="py-4 px-4">
                        {item.active ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6EE7B7]">
                            <FontAwesomeIcon
                              icon={faCheck}
                              className="w-2.5 h-2.5"
                            />
                            Aktif
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#8E9585]">
                            <FontAwesomeIcon
                              icon={faPause}
                              className="w-2.5 h-2.5"
                            />
                            Nonaktif
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-6 text-right">
                        {confirmDeleteId === item.id ? (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                deleteApiKey(item.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 rounded bg-[#FB9274] text-[#0B0D09] text-[11px] font-bold cursor-pointer"
                            >
                              Cabut
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 rounded border border-white/15 text-[11px] text-[#D8DFD0] cursor-pointer"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => toggleApiKey(item.id)}
                              title={
                                item.active
                                  ? "Nonaktifkan sementara"
                                  : "Aktifkan kembali"
                              }
                              aria-label={
                                item.active
                                  ? `Nonaktifkan ${item.name}`
                                  : `Aktifkan ${item.name}`
                              }
                              className="w-8 h-8 rounded-lg border border-white/10 bg-[#0B0D09] text-[#C6CEC0] hover:text-white inline-flex items-center justify-center cursor-pointer"
                            >
                              <FontAwesomeIcon
                                icon={item.active ? faPause : faPlay}
                                className="w-3 h-3"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEdit(item)}
                              title="Ubah batas kredit"
                              aria-label={`Ubah batas ${item.name}`}
                              className="w-8 h-8 rounded-lg border border-white/10 bg-[#0B0D09] text-[#C6CEC0] hover:text-white inline-flex items-center justify-center cursor-pointer"
                            >
                              <FontAwesomeIcon
                                icon={faPen}
                                className="w-3 h-3"
                              />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              title="Cabut API Key"
                              aria-label={`Cabut ${item.name}`}
                              className="w-8 h-8 rounded-lg border border-white/10 bg-[#0B0D09] text-[#FB9274] hover:border-[#FB9274]/50 inline-flex items-center justify-center cursor-pointer"
                            >
                              <FontAwesomeIcon
                                icon={faTrash}
                                className="w-3 h-3"
                              />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Key Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121510] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Buat API Key Baru
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Tutup modal"
                className="text-[#8E9585] hover:text-white cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-[#D8DFD0]">
                  Nama Key
                </span>
                <input
                  type="text"
                  required
                  value={newKeyName}
                  onChange={(e) => setNewKeyName(e.target.value)}
                  placeholder="Contoh: Cursor Laptop Kantor"
                  className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] text-sm text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
                />
              </label>

              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={newKeyUnlimited}
                  onChange={(e) => setNewKeyUnlimited(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#C5F154]"
                />
                <span className="text-xs text-[#C6CEC0]">
                  Tanpa batas kredit khusus (ikuti saldo PAYG / plan)
                </span>
              </label>

              {!newKeyUnlimited && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#D8DFD0]">
                    Batas Kredit (IDR)
                  </span>
                  <input
                    type="number"
                    min={10000}
                    step={10000}
                    value={newKeyLimitIdr}
                    onChange={(e) => setNewKeyLimitIdr(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] font-mono text-sm text-white focus:outline-none focus:border-[#C5F154]"
                  />
                </label>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="px-4 py-2 rounded-full border border-white/15 text-xs font-medium text-[#D8DFD0] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  onClick={() => {
                    if (newKeyName.trim()) {
                      window.setTimeout(() => setCreateOpen(false), 0);
                    }
                  }}
                  className="px-5 py-2 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-bold hover:bg-[#d3f774] cursor-pointer"
                >
                  Buat Key
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Credit Limit Modal */}
      {editingKey && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#121510] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                Atur Batas Kredit · {editingKey.name}
              </h2>
              <button
                type="button"
                onClick={() => setEditingKey(null)}
                aria-label="Tutup modal"
                className="text-[#8E9585] hover:text-white cursor-pointer"
              >
                <FontAwesomeIcon icon={faXmark} className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <label className="flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={editUnlimited}
                  onChange={(e) => setEditUnlimited(e.target.checked)}
                  className="w-4 h-4 rounded accent-[#C5F154]"
                />
                <span className="text-xs text-[#C6CEC0]">
                  Tak terbatas (ikuti saldo utama)
                </span>
              </label>

              {!editUnlimited && (
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#D8DFD0]">
                    Batas Maksimum (IDR)
                  </span>
                  <input
                    type="number"
                    min={10000}
                    step={10000}
                    value={editLimitIdr}
                    onChange={(e) => setEditLimitIdr(e.target.value)}
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] font-mono text-sm text-white focus:outline-none focus:border-[#C5F154]"
                  />
                </label>
              )}

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingKey(null)}
                  className="px-4 py-2 rounded-full border border-white/15 text-xs font-medium text-[#D8DFD0] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-bold hover:bg-[#d3f774] cursor-pointer"
                >
                  Simpan Batas
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </UserShell>
  );
}
