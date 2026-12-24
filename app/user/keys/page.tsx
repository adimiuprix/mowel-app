"use client";

import { useMemo, useState, useEffect, type FormEvent } from "react";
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
import { useAuth } from "@/components/AuthProvider";
import { formatCurrency } from "@/lib/mowel-data";

interface ApiKeyItem {
  id: string
  name: string
  maskedKey: string
  createdAt: string
  lastUsed: string
  spentIdr: number
  limitIdr: number | null
  active: boolean
  stats?: {
    totalRequests: number
    totalTokens: number
    inputTokens: number
    outputTokens: number
  }
}

export default function UserApiKeysPage() {
  const { user, isPending: authPending } = useAuth()
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>([])
  const [loading, setLoading] = useState(true)
  const currency = "IDR" as const

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "paused">(
    "all"
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Create Key Modal state
  const [createOpen, setCreateOpen] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");
  const [newKeyExpiration, setNewKeyExpiration] = useState<string>("never");
  const [newKeyCustomExpiration, setNewKeyCustomExpiration] = useState("");
  const [newKeyQuantity, setNewKeyQuantity] = useState(1);
  const [newKeyPackageId, setNewKeyPackageId] = useState<number | null>(null);
  const [newKeyUnlimitedQuota, setNewKeyUnlimitedQuota] = useState(true);
  const [newKeyQuotaLimit, setNewKeyQuotaLimit] = useState(1000000);
  const [newKeyCanQueryQuota, setNewKeyCanQueryQuota] = useState(false);
  const [userPackages, setUserPackages] = useState<any[]>([]);
  const [createdRawKey, setCreatedRawKey] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Edit Limit Modal state (not implemented - all keys share user balance)
  const [editingKey, setEditingKey] = useState<ApiKeyItem | null>(null);
  const [editUnlimited, setEditUnlimited] = useState(false);
  const [editLimitIdr, setEditLimitIdr] = useState("150000");

  // Confirm delete ID
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);

  // Fetch API keys
  const fetchApiKeys = async () => {
    if (!user?.id) {
      setLoading(false)
      return
    }

    try {
      setLoading(true)
      const response = await fetch(`/api/keys?userId=${user.id}`)
      const data = await response.json()

      if (data.success) {
        setApiKeys(data.data)
      } else {
        console.error('Failed to fetch API keys:', data.error)
      }
    } catch (error) {
      console.error('Error fetching API keys:', error)
    } finally {
      setLoading(false)
    }
  }

  // Initial fetch
  useEffect(() => {
    fetchApiKeys()
  }, [user?.id])

  // Fetch user packages when modal opens
  useEffect(() => {
    async function fetchUserPackages() {
      if (!user?.id) return
      
      try {
        const response = await fetch(`/api/token-packages/my-packages?userId=${user.id}`)
        const data = await response.json()
        if (data.success) {
          setUserPackages(data.data.packages)
        }
      } catch (error) {
        console.error('Error fetching user packages:', error)
      }
    }
    
    if (createOpen && userPackages.length === 0) {
      fetchUserPackages()
    }
  }, [createOpen, user?.id])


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
        k.maskedKey.toLowerCase().includes(q);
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

  const handleCreateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!newKeyName.trim() || !user?.id) return;
    
    setCreating(true);
    
    try {
      const response = await fetch('/api/keys', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: user.id,
          name: newKeyName.trim(),
          quantity: newKeyQuantity,
          expirationTime: newKeyExpiration === 'custom' ? newKeyCustomExpiration : newKeyExpiration,
          packageId: newKeyPackageId,
          // If a specific package is selected, quota comes from that package (not unlimited)
          hasUnlimitedQuota: newKeyPackageId ? false : newKeyUnlimitedQuota,
          quotaLimit: newKeyPackageId ? null : (newKeyUnlimitedQuota ? null : newKeyQuotaLimit),
          canQueryUserQuota: newKeyCanQueryQuota,
          mode: 'live',
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        // If single key, show full key
        if (newKeyQuantity === 1 && data.data.key) {
          setCreatedRawKey(data.data.key);
        }
        
        // Reset form
        setNewKeyName("");
        setNewKeyQuantity(1);
        setNewKeyExpiration("never");
        setNewKeyPackageId(null);
        setNewKeyUnlimitedQuota(true);
        setNewKeyQuotaLimit(1000000);
        setNewKeyCanQueryQuota(false);
        setCreateOpen(false);
        
        // Refresh keys list
        await fetchApiKeys();
        
        // Show success message for bulk creation
        if (newKeyQuantity > 1) {
          alert(`${data.data.count} API keys berhasil dibuat!`);
        }
      } else {
        alert('Gagal membuat API key: ' + data.error);
      }
    } catch (error) {
      console.error('Error creating API key:', error);
      alert('Terjadi kesalahan saat membuat API key');
    } finally {
      setCreating(false);
    }
  };

  const handleToggleApiKey = async (id: string) => {
    try {
      const response = await fetch(`/api/keys/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'toggle' }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Update local state
        setApiKeys(prev => prev.map(k => 
          k.id === id ? { ...k, active: data.data.isActive } : k
        ));
      } else {
        alert('Gagal toggle API key: ' + data.error);
      }
    } catch (error) {
      console.error('Error toggling API key:', error);
      alert('Terjadi kesalahan');
    }
  };

  const handleDeleteApiKey = async (id: string) => {
    setDeleting(id);
    
    try {
      const response = await fetch(`/api/keys/${id}`, {
        method: 'DELETE',
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Remove from local state
        setApiKeys(prev => prev.filter(k => k.id !== id));
        setConfirmDeleteId(null);
      } else {
        alert('Gagal menghapus API key: ' + data.error);
      }
    } catch (error) {
      console.error('Error deleting API key:', error);
      alert('Terjadi kesalahan');
    } finally {
      setDeleting(null);
    }
  };

  const handleOpenEdit = (item: ApiKeyItem) => {
    // Credit limit per key not implemented yet - all keys share user balance
    alert('Fitur limit per key belum diimplementasi. Semua key menggunakan balance user yang sama.');
    return;
    
    /*
    setEditingKey(item);
    setEditUnlimited(item.limitIdr === null);
    setEditLimitIdr(String(item.limitIdr ?? 150000));
    */
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    // Not implemented - all keys share user balance
  };

  return (
    <UserShell
      pageTitle="API Keys"
      pageSubtitle="Buat, atur batas kredit per key, nonaktifkan sementara, atau cabut API key seperti di OpenRouter."
      actionButton={
        !authPending && user ? (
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
        ) : null
      }
    >
      {/* Auth Loading */}
      {authPending && (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-8 text-center">
          <p className="text-sm text-[#8E9585]">Loading...</p>
        </div>
      )}

      {/* Not Logged In */}
      {!authPending && !user && (
        <div className="rounded-2xl border border-[#FDBA74]/35 bg-[#1C1510] px-5 py-4 flex items-start gap-3">
          <FontAwesomeIcon icon={faXmark} className="w-4 h-4 text-[#FDBA74] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-white">Anda belum login</p>
            <p className="text-xs text-[#8E9585]">
              Silakan login terlebih dahulu untuk mengelola API keys.{' '}
              <a href="/signin" className="text-[#C5F154] hover:underline">Login di sini</a>
            </p>
          </div>
        </div>
      )}

      {/* Logged In - Show API Keys */}
      {!authPending && user && (
        <>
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
            placeholder="Cari nama atau key..."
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
      {loading ? (
        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-8 text-center">
          <p className="text-sm text-[#8E9585]">Memuat API keys...</p>
        </div>
      ) : filteredKeys.length === 0 ? (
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
                  <th className="py-3.5 px-4">Package</th>
                  <th className="py-3.5 px-4 text-right">Quota / Tokens</th>
                  <th className="py-3.5 px-4">Expires</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-6 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-xs">
                {filteredKeys.map((item: any) => {
                  const quotaPct = item.hasUnlimitedQuota || !item.quotaLimit 
                    ? 0 
                    : Math.min(100, Math.round((item.quotaUsed / item.quotaLimit) * 100))
                  
                  const isExpired = item.expiresAt && new Date(item.expiresAt) <= new Date()
                  
                  return (
                    <tr key={item.id} className="hover:bg-white/[0.025]">
                      <td className="py-4 px-6">
                        <p className="font-bold text-white">{item.name}</p>
                        <div className="mt-1 inline-flex items-center gap-2">
                          <code className="font-mono text-[11px] text-[#8E9585]">
                            {item.maskedKey}
                          </code>
                          <button
                            type="button"
                            onClick={() => copyText(item.id, item.maskedKey)}
                            aria-label={`Salin key ${item.name}`}
                            className="text-[#6E7566] hover:text-white cursor-pointer"
                          >
                            <FontAwesomeIcon
                              icon={copiedId === item.id ? faCheck : faCopy}
                              className="w-3 h-3"
                            />
                          </button>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        {item.package ? (
                          <div className="text-xs">
                            <div className="text-white font-semibold">{item.package.name}</div>
                            <div className="text-[11px] text-[#8E9585] mt-0.5">
                              {item.package.tokensRemaining.toLocaleString()} tokens
                            </div>
                          </div>
                        ) : (
                          <span className="text-xs text-[#6EE7B7]">All Packages</span>
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        {item.package ? (
                          // Tied to a package: show package tokens remaining
                          (() => {
                            const pct = Math.min(100, Math.round((1 - item.package.tokensRemaining / (item.package.tokensRemaining + item.quotaUsed || 1)) * 100))
                            const pkgPct = item.package.tokenCount
                              ? Math.min(100, Math.round((item.package.tokensRemaining / item.package.tokenCount) * 100))
                              : 100
                            return (
                              <>
                                <div className="text-[11px] text-[#8E9585] mb-1">
                                  {item.package.tokensRemaining.toLocaleString()} tokens
                                </div>
                                <div className="ml-auto w-24 h-1 rounded-full bg-white/[0.07] overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${pkgPct <= 10 ? 'bg-[#FB9274]' : 'bg-[#C5F154]'}`}
                                    style={{ width: `${pkgPct}%` }}
                                  />
                                </div>
                              </>
                            )
                          })()
                        ) : item.hasUnlimitedQuota ? (
                          <span className="text-[#6EE7B7] font-semibold text-xs">Unlimited</span>
                        ) : (
                          <>
                            <div className="text-[11px] text-[#8E9585] mb-1">
                              {item.quotaUsed.toLocaleString()} / {item.quotaLimit?.toLocaleString() || 0}
                            </div>
                            <div className="ml-auto w-24 h-1 rounded-full bg-white/[0.07] overflow-hidden">
                              <div
                                className={`h-full rounded-full ${quotaPct >= 90 ? 'bg-[#FB9274]' : 'bg-[#C5F154]'}`}
                                style={{ width: `${quotaPct}%` }}
                              />
                            </div>
                          </>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {item.expiresAt ? (
                          <span className={isExpired ? 'text-[#FB9274]' : ''}>
                            {new Date(item.expiresAt).toLocaleDateString('id-ID', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        ) : (
                          <span className="text-[#6EE7B7]">Never</span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        {isExpired ? (
                          <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#FB9274]">
                            <FontAwesomeIcon
                              icon={faXmark}
                              className="w-2.5 h-2.5"
                            />
                            Expired
                          </span>
                        ) : item.active ? (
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
                              onClick={() => handleDeleteApiKey(item.id)}
                              disabled={deleting === item.id}
                              className="px-2.5 py-1 rounded bg-[#FB9274] text-[#0B0D09] text-[11px] font-bold cursor-pointer disabled:opacity-50"
                            >
                              {deleting === item.id ? 'Mencabut...' : 'Cabut'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              disabled={deleting === item.id}
                              className="px-2.5 py-1 rounded border border-white/15 text-[11px] text-[#D8DFD0] cursor-pointer disabled:opacity-50"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleToggleApiKey(item.id)}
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
                              disabled={deleting === item.id}
                              className="w-8 h-8 rounded-lg border border-white/10 bg-[#0B0D09] text-[#FB9274] hover:border-[#FB9274]/50 inline-flex items-center justify-center cursor-pointer disabled:opacity-50"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs overflow-y-auto">
          <div className="w-full max-w-2xl rounded-2xl border border-white/10 bg-[#121510] p-6 space-y-5 shadow-2xl my-8">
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

            <form onSubmit={handleCreateSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#C5F154]">Basic Information</h3>
                
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#D8DFD0]">
                    Name <span className="text-[#FB9274]">*</span>
                  </span>
                  <input
                    type="text"
                    required
                    value={newKeyName}
                    onChange={(e) => setNewKeyName(e.target.value)}
                    placeholder="Contoh: Production API Key"
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] text-sm text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
                  />
                </label>

                <div className="grid grid-cols-2 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#D8DFD0]">
                      Expiration Time
                    </span>
                    <select
                      value={newKeyExpiration}
                      onChange={(e) => setNewKeyExpiration(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] text-sm text-white focus:outline-none focus:border-[#C5F154]"
                    >
                      <option value="never">Never expires</option>
                      <option value="1M">1 Month</option>
                      <option value="1D">1 Day</option>
                      <option value="1H">1 Hour</option>
                      <option value="custom">Custom date/time</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#D8DFD0]">
                      Quantity
                    </span>
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={newKeyQuantity}
                      onChange={(e) => setNewKeyQuantity(Number(e.target.value))}
                      className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] font-mono text-sm text-white focus:outline-none focus:border-[#C5F154]"
                    />
                  </label>
                </div>

                {newKeyExpiration === 'custom' && (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#D8DFD0]">
                      Custom Expiration Date & Time
                    </span>
                    <input
                      type="datetime-local"
                      value={newKeyCustomExpiration}
                      onChange={(e) => setNewKeyCustomExpiration(e.target.value)}
                      className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] text-sm text-white focus:outline-none focus:border-[#C5F154]"
                    />
                  </label>
                )}

                {newKeyQuantity > 1 && (
                  <div className="rounded-xl bg-[#C5F154]/10 border border-[#C5F154]/20 px-4 py-3">
                    <p className="text-xs text-[#C5F154]">
                      <FontAwesomeIcon icon={faKey} className="w-3 h-3 mr-1.5" />
                      {newKeyQuantity} API keys akan dibuat dengan nama random suffix
                    </p>
                  </div>
                )}
              </div>

              {/* Quota Settings */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#C5F154]">Quota Settings</h3>
                
                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newKeyUnlimitedQuota}
                    onChange={(e) => setNewKeyUnlimitedQuota(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#C5F154]"
                  />
                  <span className="text-xs text-[#C6CEC0]">
                    Unlimited Quota (tidak ada batas kuota tersendiri)
                  </span>
                </label>

                {!newKeyUnlimitedQuota && (
                  <label className="block space-y-1.5">
                    <span className="text-xs font-semibold text-[#D8DFD0]">
                      Quota Limit (tokens)
                    </span>
                    <input
                      type="number"
                      min={1000}
                      step={1000}
                      value={newKeyQuotaLimit}
                      onChange={(e) => setNewKeyQuotaLimit(Number(e.target.value))}
                      className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] font-mono text-sm text-white focus:outline-none focus:border-[#C5F154]"
                    />
                    <p className="text-[11px] text-[#6E7566]">
                      API key akan berhenti bekerja setelah mencapai limit ini
                    </p>
                  </label>
                )}
              </div>

              {/* Advanced Settings */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold text-[#C5F154]">Advanced Settings</h3>
                
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-[#D8DFD0]">
                    Token Package (Optional)
                  </span>
                  <select
                    value={newKeyPackageId || ''}
                    onChange={(e) => setNewKeyPackageId(e.target.value ? Number(e.target.value) : null)}
                    className="w-full h-11 px-3.5 rounded-xl border border-white/10 bg-[#0B0D09] text-sm text-white focus:outline-none focus:border-[#C5F154]"
                  >
                    <option value="">Gunakan semua paket (default)</option>
                    {userPackages
                      .filter(p => p.status === 'active' && new Date(p.expiresAt) > new Date())
                      .map((pkg) => (
                        <option key={pkg.id} value={pkg.id}>
                          {pkg.package.name} - {pkg.tokensRemaining.toLocaleString()} tokens tersisa
                        </option>
                      ))}
                  </select>
                  <p className="text-[11px] text-[#6E7566]">
                    Pilih paket token tertentu yang akan digunakan API key ini, atau biarkan kosong untuk menggunakan semua paket secara otomatis
                  </p>
                </label>

                <label className="flex items-center gap-2.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newKeyCanQueryQuota}
                    onChange={(e) => setNewKeyCanQueryQuota(e.target.checked)}
                    className="w-4 h-4 rounded accent-[#C5F154]"
                  />
                  <span className="text-xs text-[#C6CEC0]">
                    Allow Querying User Quota (izinkan API key memeriksa sisa kuota akun)
                  </span>
                </label>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  disabled={creating}
                  className="px-4 py-2 rounded-full border border-white/15 text-xs font-medium text-[#D8DFD0] cursor-pointer disabled:opacity-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={creating || !newKeyName.trim()}
                  className="px-5 py-2 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-bold hover:bg-[#d3f774] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {creating ? 'Membuat...' : `Buat ${newKeyQuantity} Key${newKeyQuantity > 1 ? 's' : ''}`}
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
        </>
      )}
    </UserShell>
  );
}
