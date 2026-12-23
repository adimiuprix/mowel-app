"use client";

import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight,
  faCheck,
  faClock,
  faCoins,
  faCopy,
  faLock,
  faQrcode,
  faReceipt,
  faShieldHalved,
  faTriangleExclamation,
  faWallet,
  faXmark,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import { useMowel, type PaymentMethodType } from "@/context/MowelContext";
import { useAuth } from "@/components/AuthProvider";
import { IDR_PER_USD, formatCurrency } from "@/lib/mowel-data";

interface QuotaOption {
  id: number;
  slug: string;
  name: string;
  priceIdr: number;
  tokenCount: number;
  tokenLabel: string;
  tokenCompact: string;
  subtitle: string;
  isPopular: boolean;
}

interface UsdtNetwork {
  id: "trc20" | "bep20" | "polygon";
  label: string;
  chainName: string;
  tokenStandard: string;
  contractSnippet: string;
  confirmations: string;
  address: string;
  eta: string;
}

const USDT_NETWORKS: UsdtNetwork[] = [
  {
    id: "trc20",
    label: "TRC-20",
    chainName: "TRON (TRC-20)",
    tokenStandard: "TRC-20 Token",
    contractSnippet: "TR7NHqje...tLj6t",
    confirmations: "19 blok",
    address: "TQn9Y2khEsLJW1ChVWFMSMeRDow5KcbLSE",
    eta: "1–3 menit",
  },
  {
    id: "bep20",
    label: "BEP-20",
    chainName: "BNB Smart Chain (BEP-20)",
    tokenStandard: "BEP-20 Token",
    contractSnippet: "0x55d398...3197955",
    confirmations: "15 blok",
    address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    eta: "< 1 menit",
  },
  {
    id: "polygon",
    label: "Polygon",
    chainName: "Polygon PoS (USDT)",
    tokenStandard: "ERC-20 / PoS",
    contractSnippet: "0xc2132D...8e8F",
    confirmations: "30 blok",
    address: "0x71C7656EC7ab88b098defB751B7401B5f6d8976F",
    eta: "< 1 menit",
  },
];

const VALIDITY_DAYS = 30;
const TOKENS_PER_IDR = 50;
const RATE_LOCK_SECONDS = 15 * 60;

function formatUsdtAmount(priceIdr: number): number {
  return Number((priceIdr / IDR_PER_USD).toFixed(2));
}

function formatCountdown(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function UserCreditsPage() {
  const { currency, balanceIdr, lockedBalanceIdr, deposits, addDeposit } =
    useMowel();
  const { user, isPending: authPending } = useAuth();

  const [quotaOptions, setQuotaOptions] = useState<QuotaOption[]>([]);
  const [userPackages, setUserPackages] = useState<any[]>([]);
  const [totalActiveTokens, setTotalActiveTokens] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingUserPackages, setLoadingUserPackages] = useState(true);
  const [paymentTab, setPaymentTab] = useState<PaymentMethodType>("QRIS");
  const [selectedQuotaId, setSelectedQuotaId] = useState<number | null>(null);
  const [selectedNetworkId, setSelectedNetworkId] =
    useState<UsdtNetwork["id"]>("trc20");
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(RATE_LOCK_SECONDS);
  const [invoiceCode, setInvoiceCode] = useState("INV-2026-8410");
  const [copiedAddress, setCopiedAddress] = useState(false);
  const [copiedAmount, setCopiedAmount] = useState(false);
  const [copiedNmid, setCopiedNmid] = useState(false);
  const [topupSuccessMsg, setTopupSuccessMsg] = useState<string | null>(null);

  // Fetch token packages from API
  useEffect(() => {
    async function fetchPackages() {
      try {
        console.log('Fetching token packages...');
        const response = await fetch('/api/token-packages');
        
        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);
        
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const text = await response.text();
        console.log('Response text:', text.substring(0, 200));
        
        if (!text) {
          throw new Error('Empty response from API');
        }
        
        const data = JSON.parse(text);
        console.log('Parsed data:', data);
        
        if (data.success && Array.isArray(data.data)) {
          console.log('Setting quota options:', data.data.length, 'packages');
          setQuotaOptions(data.data);
          // Set default selected quota to popular one
          const popularPackage = data.data.find((p: QuotaOption) => p.isPopular);
          if (popularPackage) {
            setSelectedQuotaId(popularPackage.id);
          } else if (data.data.length > 0) {
            setSelectedQuotaId(data.data[0].id);
          }
        } else {
          console.error('Invalid data format:', data);
          throw new Error('Invalid data format from API');
        }
      } catch (error) {
        console.error('Failed to fetch token packages:', error);
        // Fallback: use empty array
        setQuotaOptions([]);
      } finally {
        setLoading(false);
      }
    }
    
    fetchPackages();
  }, []);

  // Fetch user's purchased packages - reusable function
  const fetchUserPackages = async () => {
    if (!user?.id) {
      console.log('[FetchPackages] No user ID, skipping');
      setLoadingUserPackages(false);
      return;
    }
    
    try {
      console.log('[FetchPackages] Starting fetch for userId:', user.id);
      setLoadingUserPackages(true);
      
      const response = await fetch(`/api/token-packages/my-packages?userId=${user.id}`, {
        cache: 'no-store', // Force fresh data
      });
      const data = await response.json();
      
      console.log('[FetchPackages] Response:', data);
      
      if (data.success) {
        console.log('[FetchPackages] Setting packages:', data.data.packages.length);
        console.log('[FetchPackages] Setting totalActiveTokens:', data.data.totalActiveTokens);
        
        setUserPackages(data.data.packages);
        setTotalActiveTokens(data.data.totalActiveTokens);
        
        console.log('[FetchPackages] State updated');
      } else {
        console.error('[FetchPackages] Failed:', data.error);
      }
    } catch (error) {
      console.error('[FetchPackages] Error:', error);
    } finally {
      setLoadingUserPackages(false);
    }
  };

  // Initial fetch when user changes
  useEffect(() => {
    console.log('[UseEffect] User changed, fetching packages');
    fetchUserPackages();
  }, [user?.id]); // Re-fetch when user changes

  useEffect(() => {
    if (!paymentModalOpen) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [paymentModalOpen]);

  const selectedQuota = quotaOptions.find((q) => q.id === selectedQuotaId) ?? quotaOptions[0];
  const selectedNetwork =
    USDT_NETWORKS.find((n) => n.id === selectedNetworkId) ?? USDT_NETWORKS[0];

  const activeUsdtAmount = selectedQuota ? formatUsdtAmount(selectedQuota.priceIdr) : 0;
  const activeDepositBatch = deposits.find((d) => d.lockStatus !== "Locked");
  const activeEstimatedTokens = Math.round(balanceIdr * TOKENS_PER_IDR);

  const qrisMerchantNmid = "ID1024389012845";
  const qrisPayload = selectedQuota ? `00020101021226580016ID.CO.QRIS.WWW011893600914${qrisMerchantNmid}520457345303360540${selectedQuota.priceIdr}5802ID5917PT MOWEL AI IDN6007JAKARTA62140110${invoiceCode}6304` : '';

  const openPaymentModal = () => {
    setSecondsLeft(RATE_LOCK_SECONDS);
    setInvoiceCode(
      `INV-${paymentTab}-${Math.floor(1000 + Math.random() * 9000)}`
    );
    setCopiedAddress(false);
    setCopiedAmount(false);
    setCopiedNmid(false);
    setPaymentModalOpen(true);
  };

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(selectedNetwork.address);
    } catch {
      // Clipboard fallback handled by feedback indicator
    }
    setCopiedAddress(true);
    window.setTimeout(() => setCopiedAddress(false), 2000);
  };

  const handleCopyAmount = async () => {
    if (!selectedQuota) return;
    
    const amountText =
      paymentTab === "QRIS"
        ? String(selectedQuota.priceIdr)
        : activeUsdtAmount.toFixed(2);
    try {
      await navigator.clipboard.writeText(amountText);
    } catch {
      // Clipboard fallback handled by feedback indicator
    }
    setCopiedAmount(true);
    window.setTimeout(() => setCopiedAmount(false), 2000);
  };

  const handleCopyNmid = async () => {
    try {
      await navigator.clipboard.writeText(qrisMerchantNmid);
    } catch {
      // Clipboard fallback handled by feedback indicator
    }
    setCopiedNmid(true);
    window.setTimeout(() => setCopiedNmid(false), 2000);
  };

  const handleConfirmPayment = async () => {
    if (!selectedQuota) return;
    
    if (!user?.id) {
      alert('Anda harus login terlebih dahulu');
      return;
    }
    
    const isUsdt = paymentTab === "USDT";
    
    try {
      console.log('Processing payment for user:', user.id);
      
      // Call purchase API
      const response = await fetch('/api/token-packages/purchase', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          userId: user.id,
          packageId: selectedQuota.id,
          paymentMethod: paymentTab.toLowerCase(),
          paymentNetwork: isUsdt ? selectedNetwork.label : undefined,
          usdtAmount: isUsdt ? activeUsdtAmount : undefined,
        }),
      });
      
      const data = await response.json();
      
      if (data.success) {
        console.log('Purchase successful:', data.data);
        
        // Auto-confirm payment for demo (in production, this comes from webhook)
        const confirmResponse = await fetch('/api/token-packages/confirm-payment', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            userPackageId: data.data.id,
          }),
        });
        
        const confirmData = await confirmResponse.json();
        console.log('Payment confirmation response:', confirmData);
        
        if (!confirmData.success) {
          console.error('Payment confirmation failed:', confirmData.error);
          alert('Gagal konfirmasi pembayaran: ' + confirmData.error);
          return;
        }
        
        console.log('Payment confirmed successfully');
        
        // Refresh user packages BEFORE showing success message
        console.log('[ConfirmPayment] Calling fetchUserPackages()');
        await fetchUserPackages();
        console.log('[ConfirmPayment] fetchUserPackages() completed');
        
        // Also add to context for backward compatibility
        addDeposit(
          selectedQuota.priceIdr,
          isUsdt
            ? `Top-up Kuota ${selectedQuota.tokenLabel} via USDT (${selectedNetwork.label})`
            : `Top-up Kuota ${selectedQuota.tokenLabel} via QRIS`,
          {
            tierId: String(selectedQuota.id),
            tierName: `Kuota ${selectedQuota.tokenCompact} Token`,
            validityDays: VALIDITY_DAYS,
            tokenAmountLabel: selectedQuota.tokenLabel,
            method: paymentTab,
            network: isUsdt ? selectedNetwork.label : undefined,
            usdtAmount: isUsdt ? activeUsdtAmount : undefined,
          }
        );
        
        setPaymentModalOpen(false);
        setTopupSuccessMsg(
          isUsdt
            ? `Pembayaran ${activeUsdtAmount.toFixed(2)} USDT (${selectedNetwork.label}) terkonfirmasi · ${selectedQuota.tokenLabel} ditambahkan ke saldo.`
            : `Pembayaran QRIS ${formatCurrency(selectedQuota.priceIdr, "IDR")} terkonfirmasi · ${selectedQuota.tokenLabel} ditambahkan ke saldo.`
        );
        
      } else {
        console.error('Purchase failed:', data.error);
        alert('Pembayaran gagal: ' + data.error);
      }
      
    } catch (error) {
      console.error('Payment error:', error);
      alert('Terjadi kesalahan saat memproses pembayaran');
    }
    
    window.setTimeout(() => setTopupSuccessMsg(null), 5000);
  };

  return (
    <UserShell
      pageTitle="Kredit & Tagihan"
      pageSubtitle="Pilih metode pembayaran QRIS atau USDT, tentukan nominal Rupiah dan kuota token yang diinginkan, lalu bayar langsung."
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
          <FontAwesomeIcon icon={faTriangleExclamation} className="w-4 h-4 text-[#FDBA74] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <p className="text-sm font-semibold text-white">Anda belum login</p>
            <p className="text-xs text-[#8E9585]">
              Silakan login terlebih dahulu untuk membeli paket token.{' '}
              <a href="/signin" className="text-[#C5F154] hover:underline">Login di sini</a>
            </p>
          </div>
        </div>
      )}

      {topupSuccessMsg && (
        <div
          role="status"
          className="rounded-2xl border border-[#6EE7B7]/35 bg-[#121C16] px-5 py-3.5 flex items-center gap-3 text-xs font-semibold text-[#6EE7B7]"
        >
          <FontAwesomeIcon icon={faCheck} className="w-3.5 h-3.5 shrink-0" />
          <span>{topupSuccessMsg}</span>
        </div>
      )}

      {/* Compact Balance Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="rounded-2xl border border-[#C5F154]/25 bg-[#121510] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#8E9585]">Total Token Aktif</p>
            {loadingUserPackages ? (
              <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#8E9585]">
                Loading...
              </p>
            ) : (
              <>
                <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-white">
                  {totalActiveTokens.toLocaleString("id-ID")}
                  {/* Debug info */}
                  {process.env.NODE_ENV === 'development' && (
                    <span className="text-xs text-[#6E7566] ml-2">
                      ({userPackages.length} total)
                    </span>
                  )}
                </p>
                <p className="text-xs font-mono tabular-nums text-[#C5F154]">
                  {userPackages.filter(p => p.status === 'active' && new Date(p.expiresAt) > new Date()).length > 0
                    ? `${userPackages.filter(p => p.status === 'active' && new Date(p.expiresAt) > new Date()).length} paket aktif`
                    : user ? "Belum ada paket aktif" : "Login untuk melihat saldo"}
                </p>
              </>
            )}
          </div>
          <span className="w-10 h-10 rounded-xl bg-[#C5F154]/12 border border-[#C5F154]/25 flex items-center justify-center text-[#C5F154] shrink-0">
            <FontAwesomeIcon icon={faWallet} className="w-4 h-4" />
          </span>
        </div>

        <div className="rounded-2xl border border-white/[0.08] bg-[#121510] p-5 flex items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs text-[#8E9585]">Token Terkunci</p>
            {loadingUserPackages ? (
              <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#8E9585]">
                Loading...
              </p>
            ) : (
              <>
                <p className="text-2xl sm:text-3xl font-extrabold font-mono tabular-nums text-[#FDBA74]">
                  {userPackages
                    .filter(p => p.lockStatus === 'Locked' || (p.status === 'expired'))
                    .reduce((sum, p) => sum + p.tokensRemaining, 0)
                    .toLocaleString("id-ID")}
                </p>
                <p className="text-xs text-[#6E7566]">
                  {userPackages.filter(p => p.lockStatus === 'Locked' || p.status === 'expired').length > 0
                    ? `${userPackages.filter(p => p.lockStatus === 'Locked' || p.status === 'expired').length} paket expired`
                    : 'Tidak ada paket expired'}
                </p>
              </>
            )}
          </div>
          <span className="w-10 h-10 rounded-xl bg-[#FDBA74]/10 border border-[#FDBA74]/25 flex items-center justify-center text-[#FDBA74] shrink-0">
            <FontAwesomeIcon icon={faLock} className="w-4 h-4" />
          </span>
        </div>
      </section>

      {/* Main Simplified Top-Up Section (7 + 5 Split Matching Project Pattern) */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Parent Payment Tabs (QRIS / USDT) + Proportional Quota Cards */}
        <div className="lg:col-span-7 rounded-2xl border border-white/[0.08] bg-[#121510] p-6 space-y-6">
          {/* Two Parent Tabs: QRIS or USDT */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-[#D8DFD0]">
                Metode Pembayaran
              </p>
              <span className="text-xs font-mono text-[#8E9585]">
                {paymentTab === "QRIS"
                  ? "QRIS · Rupiah (IDR)"
                  : "USDT · Crypto"}
              </span>
            </div>

            <div
              role="tablist"
              aria-label="Pilih metode pembayaran QRIS atau USDT"
              className="grid grid-cols-2 gap-2 p-1.5 rounded-xl border border-white/[0.08] bg-[#0B0D09]"
            >
              <button
                type="button"
                role="tab"
                aria-selected={paymentTab === "QRIS"}
                onClick={() => setPaymentTab("QRIS")}
                className={`flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  paymentTab === "QRIS"
                    ? "bg-[#C5F154] text-[#0B0D09]"
                    : "text-[#9FA696] hover:text-white hover:bg-white/[0.03]"
                }`}
              >
                <FontAwesomeIcon icon={faQrcode} className="w-3.5 h-3.5 shrink-0" />
                <span>QRIS</span>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={paymentTab === "USDT"}
                onClick={() => setPaymentTab("USDT")}
                className={`flex items-center justify-center gap-2.5 py-2.5 px-4 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  paymentTab === "USDT"
                    ? "bg-[#C5F154] text-[#0B0D09]"
                    : "text-[#9FA696] hover:text-white hover:bg-white/[0.03]"
                }`}
              >
                <FontAwesomeIcon icon={faCoins} className="w-3.5 h-3.5 shrink-0" />
                <span>USDT</span>
              </button>
            </div>

            <p className="text-xs text-[#8E9585] leading-relaxed">
              {paymentTab === "QRIS"
                ? "Pembayaran Rupiah instan dari mobile banking maupun e-wallet berlogo QRIS tanpa biaya tambahan."
                : `Pembayaran USDT dengan konversi otomatis dari harga Rupiah (1 USDT = Rp ${IDR_PER_USD.toLocaleString("id-ID")}).`}
            </p>
          </div>

          {/* Proportional 2-Column Quota Cards Grid */}
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-white">
                Pilih Kuota Token
              </h2>
              <span className="text-xs text-[#8E9585]">
                Masa aktif {VALIDITY_DAYS} hari
              </span>
            </div>

            <div
              role="radiogroup"
              aria-label="Pilihan kuota token Rupiah"
              className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            >
              {loading ? (
                <div className="col-span-2 text-center py-8">
                  <p className="text-sm text-[#8E9585]">Loading packages...</p>
                </div>
              ) : quotaOptions.length === 0 ? (
                <div className="col-span-2 text-center py-8">
                  <p className="text-sm text-white">No packages available</p>
                </div>
              ) : (
                quotaOptions.map((option) => {
                  const isSelected = option.id === selectedQuotaId;
                  const usdtVal = formatUsdtAmount(option.priceIdr);

                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => setSelectedQuotaId(option.id)}
                      className={`group rounded-2xl border p-5 text-left transition-colors cursor-pointer flex flex-col justify-between gap-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C5F154] ${
                        isSelected
                          ? "border-[#C5F154] bg-[#171C12]"
                          : "border-white/[0.08] bg-[#0B0D09] hover:border-white/25"
                      }`}
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`text-xs font-semibold ${
                              option.isPopular
                                ? "text-[#C5F154]"
                                : "text-[#8E9585]"
                            }`}
                          >
                            {option.isPopular ? "Populer · Kuota PAYG" : "Kuota PAYG"}
                          </span>

                          <span
                            className={`w-5 h-5 rounded-full border flex items-center justify-center transition-colors shrink-0 ${
                              isSelected
                                ? "border-[#C5F154] bg-[#C5F154] text-[#0B0D09]"
                                : "border-white/20 bg-[#121510] text-transparent group-hover:border-white/40"
                            }`}
                          >
                            <FontAwesomeIcon icon={faCheck} className="w-2.5 h-2.5" />
                          </span>
                        </div>

                        <div className="space-y-1">
                          <p className="text-xl font-extrabold tracking-tight font-mono tabular-nums text-white whitespace-nowrap">
                            {option.tokenLabel}
                          </p>
                          <p className="text-xs text-[#8E9585] truncate">
                            {option.subtitle}
                          </p>
                        </div>
                      </div>

                      <div className="pt-3.5 border-t border-white/[0.07] flex items-baseline justify-between gap-2">
                        <span
                          className={`text-base font-extrabold font-mono tabular-nums whitespace-nowrap ${
                            isSelected ? "text-[#C5F154]" : "text-white"
                          }`}
                        >
                          {formatCurrency(option.priceIdr, "IDR")}
                        </span>

                        {paymentTab === "USDT" ? (
                          <span className="text-xs font-mono font-semibold tabular-nums text-[#6EE7B7] whitespace-nowrap">
                            {usdtVal.toFixed(2)} USDT
                          </span>
                        ) : (
                          <span className="text-[11px] font-mono text-[#6E7566] whitespace-nowrap">
                            QRIS · Rp 0 fee
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right: Order Summary & Payment Trigger */}
        <aside className="lg:col-span-5 rounded-2xl border border-[#C5F154]/25 bg-[#121510] p-6 space-y-5 lg:sticky lg:top-24">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-1">
              <p className="text-xs text-[#8E9585]">Ringkasan Pembayaran</p>
              <h2 className="text-lg font-extrabold text-white">
                {paymentTab === "QRIS" ? "Pembayaran QRIS" : "Pembayaran USDT"}
              </h2>
            </div>
            <span className="w-9 h-9 rounded-xl bg-[#C5F154]/12 border border-[#C5F154]/25 flex items-center justify-center text-[#C5F154] shrink-0">
              <FontAwesomeIcon
                icon={paymentTab === "QRIS" ? faQrcode : faCoins}
                className="w-4 h-4"
              />
            </span>
          </div>

          <div className="rounded-xl border border-white/[0.07] bg-[#0B0D09] p-4 divide-y divide-white/[0.06] text-xs">
            <div className="pb-3 flex items-center justify-between gap-3">
              <span className="text-[#8E9585]">Kuota Token</span>
              <span className="font-mono font-bold tabular-nums text-[#C5F154]">
                {selectedQuota?.tokenLabel || '-'}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[#8E9585]">Harga Rupiah</span>
              <span className="font-mono font-semibold tabular-nums text-white">
                {selectedQuota ? formatCurrency(selectedQuota.priceIdr, "IDR") : '-'}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[#8E9585]">Metode</span>
              <span className="font-semibold text-white">
                {paymentTab === "QRIS"
                  ? "QRIS Instan"
                  : `USDT (${selectedNetwork.label})`}
              </span>
            </div>
            <div className="py-3 flex items-center justify-between gap-3">
              <span className="text-[#8E9585]">Masa Aktif</span>
              <span className="font-mono tabular-nums text-white">
                {VALIDITY_DAYS} Hari
              </span>
            </div>
            <div className="pt-3 flex items-baseline justify-between gap-3">
              <span className="font-semibold text-white">Total Tagihan</span>
              {paymentTab === "QRIS" ? (
                <span className="text-xl font-extrabold font-mono tabular-nums text-white">
                  {selectedQuota ? formatCurrency(selectedQuota.priceIdr, "IDR") : '-'}
                </span>
              ) : (
                <span className="text-xl font-extrabold font-mono tabular-nums text-[#6EE7B7]">
                  {activeUsdtAmount.toFixed(2)} USDT
                </span>
              )}
            </div>
          </div>

          {paymentTab === "USDT" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-semibold text-[#D8DFD0]">
                  Pilih Jaringan USDT
                </span>
                <span className="font-mono text-[11px] text-[#6EE7B7]">
                  {selectedNetwork.eta}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {USDT_NETWORKS.map((net) => {
                  const active = net.id === selectedNetwork.id;
                  return (
                    <button
                      key={net.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedNetworkId(net.id)}
                      className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? "border-[#6EE7B7] bg-[#121C16] text-[#6EE7B7]"
                          : "border-white/[0.08] bg-[#0B0D09] text-[#9FA696] hover:text-white hover:border-white/25"
                      }`}
                    >
                      {net.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <button
            type="button"
            onClick={openPaymentModal}
            disabled={!selectedQuota || loading}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-5 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-extrabold hover:bg-[#d3f774] transition-colors cursor-pointer whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <FontAwesomeIcon
              icon={paymentTab === "QRIS" ? faQrcode : faCoins}
              className="w-3.5 h-3.5"
            />
            <span>
              {paymentTab === "QRIS"
                ? selectedQuota ? `Bayar via QRIS · ${formatCurrency(selectedQuota.priceIdr, "IDR")}` : 'Loading...'
                : selectedQuota ? `Bayar via USDT · ${activeUsdtAmount.toFixed(2)} USDT` : 'Loading...'}
            </span>
            <FontAwesomeIcon icon={faArrowRight} className="w-3 h-3" />
          </button>

          <p className="text-xs text-[#8E9585] leading-relaxed flex items-start gap-2">
            <FontAwesomeIcon
              icon={faClock}
              className="w-3 h-3 mt-0.5 text-[#8E9585] shrink-0"
            />
            <span>
              Kuota token otomatis masuk ke saldo akunmu segera setelah
              pembayaran terkonfirmasi.
            </span>
          </p>
        </aside>
      </section>

      {/* Clean Transaction History */}
      <section className="rounded-2xl border border-white/[0.08] bg-[#121510] overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.07] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FontAwesomeIcon
              icon={faReceipt}
              className="w-3.5 h-3.5 text-[#C5F154]"
            />
            <h2 className="text-base font-bold text-white">
              Riwayat Pembelian Kuota
            </h2>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#8E9585]">
            {loadingUserPackages ? (
              'Loading...'
            ) : (
              `${userPackages.length} transaksi`
            )}
          </span>
        </div>

        {loadingUserPackages ? (
          <div className="py-12 px-6 text-center space-y-1.5">
            <p className="text-sm font-bold text-white">Loading...</p>
            <p className="text-xs text-[#6E7566]">
              Memuat riwayat pembelian...
            </p>
          </div>
        ) : !user ? (
          <div className="py-12 px-6 text-center space-y-1.5">
            <p className="text-sm font-bold text-white">
              Login untuk melihat riwayat
            </p>
            <p className="text-xs text-[#6E7566]">
              Silakan login terlebih dahulu untuk melihat riwayat pembelian kuota.
            </p>
          </div>
        ) : userPackages.length === 0 ? (
          <div className="py-12 px-6 text-center space-y-1.5">
            <p className="text-sm font-bold text-white">
              Belum ada pembelian kuota
            </p>
            <p className="text-xs text-[#6E7566]">
              Pilih tab QRIS atau USDT di atas, pilih nominal kuota token, lalu
              selesaikan pembayaran.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-white/[0.06] text-xs">
            {userPackages.map((item) => {
              const isLocked = item.lockStatus === "Locked" || item.status === "expired";
              const isActive = item.status === "active" && new Date(item.expiresAt) > new Date();
              const expiryDate = new Date(item.expiresAt);
              const purchaseDate = new Date(item.purchasedAt);
              
              return (
                <div
                  key={item.id}
                  className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-bold text-white">
                        {item.package.tokenLabel}
                      </p>
                      <span className="text-[#6E7566]">·</span>
                      <span className="font-mono text-[#9FA696]">
                        {item.paymentMethod.toUpperCase()}
                        {item.paymentNetwork ? ` (${item.paymentNetwork})` : ""}
                      </span>
                      {item.paymentStatus === 'pending' && (
                        <>
                          <span className="text-[#6E7566]">·</span>
                          <span className="text-[#FDBA74] font-semibold">Pending</span>
                        </>
                      )}
                    </div>
                    <p className="text-[11px] font-mono text-[#6E7566]">
                      Dibeli: {purchaseDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                      {' · '}
                      Berlaku s/d: {expiryDate.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </p>
                    <p className="text-[11px] text-[#8E9585]">
                      Sisa token: {item.tokensRemaining.toLocaleString('id-ID')} dari {item.tokenCount.toLocaleString('id-ID')}
                    </p>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-5 shrink-0">
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                        isLocked 
                          ? "text-[#FDBA74]" 
                          : isActive
                            ? "text-[#6EE7B7]"
                            : "text-[#8E9585]"
                      }`}
                    >
                      <FontAwesomeIcon
                        icon={isLocked ? faLock : isActive ? faCheck : faClock}
                        className="w-2.5 h-2.5"
                      />
                      <span>
                        {isLocked 
                          ? "Expired" 
                          : isActive 
                            ? "Aktif" 
                            : item.paymentStatus === 'pending'
                              ? "Pending"
                              : "Unknown"}
                      </span>
                    </span>

                    <div className="text-right font-mono tabular-nums">
                      <p className="font-bold text-white">
                        {formatCurrency(item.priceIdrPaid, currency)}
                      </p>
                      {item.usdtAmount && (
                        <p className="text-[11px] text-[#6EE7B7]">
                          {item.usdtAmount.toFixed(2)} USDT
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Payment Confirmation Modal (QRIS or Professional USDT Checkout) */}
      {paymentModalOpen && selectedQuota && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="payment-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          onClick={() => setPaymentModalOpen(false)}
        >
          <div
            className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#121510] p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.07] pb-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 text-xs font-mono">
                  <span className="text-[#C5F154] font-semibold">
                    {selectedQuota.tokenLabel}
                  </span>
                  <span className="text-[#6E7566]">·</span>
                  <span className="text-[#8E9585]">{invoiceCode}</span>
                </div>
                <h2
                  id="payment-modal-title"
                  className="text-lg font-extrabold text-white"
                >
                  {paymentTab === "QRIS"
                    ? "Pembayaran Deposit QRIS"
                    : "Pembayaran Deposit USDT"}
                </h2>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1.5 text-xs font-mono tabular-nums text-[#FDBA74]">
                  <FontAwesomeIcon icon={faClock} className="w-3 h-3" />
                  <span>{formatCountdown(secondsLeft)}</span>
                </span>
                <button
                  type="button"
                  onClick={() => setPaymentModalOpen(false)}
                  aria-label="Tutup jendela pembayaran"
                  className="w-8 h-8 rounded-lg border border-white/10 bg-[#0B0D09] flex items-center justify-center text-[#9FA696] hover:text-white cursor-pointer"
                >
                  <FontAwesomeIcon icon={faXmark} className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {paymentTab === "QRIS" ? (
              <div className="space-y-5">
                {/* Scannable QRIS Code + Exact Rupiah Amount */}
                <div className="rounded-xl border border-white/[0.08] bg-[#0B0D09] p-4 flex flex-col sm:flex-row items-center gap-5">
                  <div className="shrink-0 space-y-2 text-center">
                    <div className="w-36 h-36 rounded-xl bg-white p-2.5 flex items-center justify-center mx-auto">
                      <QRCodeSVG
                        value={qrisPayload}
                        size={124}
                        bgColor="#FFFFFF"
                        fgColor="#0B0D09"
                        level="M"
                      />
                    </div>
                    <p className="text-[11px] font-mono text-[#8E9585]">
                      QRIS Standar Nasional
                    </p>
                  </div>

                  <div className="flex-1 min-w-0 w-full space-y-3 text-center sm:text-left">
                    <div className="space-y-1">
                      <p className="text-xs text-[#8E9585]">
                        Total Pembayaran QRIS
                      </p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                        <p className="text-2xl sm:text-[26px] font-extrabold font-mono tabular-nums text-[#C5F154]">
                          {formatCurrency(selectedQuota.priceIdr, "IDR")}
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyAmount}
                          aria-label="Salin nominal Rupiah"
                          className="px-2.5 py-1 rounded-lg border border-white/10 bg-[#121510] text-[11px] font-semibold text-[#D8DFD0] hover:border-[#C5F154]/40 hover:text-[#C5F154] transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <FontAwesomeIcon
                            icon={copiedAmount ? faCheck : faCopy}
                            className="w-2.5 h-2.5"
                          />
                          <span>{copiedAmount ? "Tersalin" : "Salin"}</span>
                        </button>
                      </div>
                      <p className="text-xs font-mono tabular-nums text-[#8E9585]">
                        Tanpa kode unik · Biaya admin Rp 0 (Gratis)
                      </p>
                    </div>

                    <p className="text-[11px] text-[#9FA696] leading-relaxed">
                      Scan melalui BCA mobile, Livin&apos;, BRImo, GoPay, OVO,
                      DANA, atau ShopeePay untuk aktivasi instan.
                    </p>
                  </div>
                </div>

                {/* Merchant NMID & Invoice Reference */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#D8DFD0]">
                      NMID Merchant &amp; Referensi QRIS
                    </span>
                    <span className="font-mono text-[11px] text-[#6EE7B7]">
                      QRIS Dinamis
                    </span>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0B0D09] p-3.5 flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-white break-all select-all">
                      {qrisMerchantNmid} · {invoiceCode}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyNmid}
                      aria-label="Salin NMID Merchant QRIS"
                      className="px-3 py-1.5 rounded-lg border border-white/10 bg-[#121510] text-xs font-semibold text-[#C5F154] hover:border-[#C5F154]/40 transition-colors shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <FontAwesomeIcon
                        icon={copiedNmid ? faCheck : faCopy}
                        className="w-3 h-3"
                      />
                      <span>{copiedNmid ? "Tersalin" : "Salin NMID"}</span>
                    </button>
                  </div>
                </div>

                {/* General QRIS Payment Details Table */}
                <div className="rounded-xl border border-white/[0.08] bg-[#0B0D09] px-4 divide-y divide-white/[0.06] text-xs">
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Nama Merchant</span>
                    <span className="font-semibold text-white text-right">
                      PT Mowel AI Indonesia
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Kanal Didukung</span>
                    <span className="text-white text-right">
                      Semua Mobile Banking &amp; E-Wallet
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Verifikasi Saldo</span>
                    <span className="font-mono tabular-nums text-white text-right">
                      Otomatis (1–5 detik)
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Kuota Token Diterima</span>
                    <span className="font-mono font-bold tabular-nums text-[#C5F154] text-right">
                      {selectedQuota.tokenLabel} · {VALIDITY_DAYS} hari
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Biaya Layanan</span>
                    <span className="font-semibold text-[#6EE7B7] text-right">
                      Gratis (Rp 0)
                    </span>
                  </div>
                </div>

                {/* QRIS Verification Notice */}
                <div className="rounded-xl border border-[#6EE7B7]/25 bg-[#101914] px-3.5 py-2.5 flex items-start gap-2.5 text-[11px] leading-relaxed text-[#C6CEC0]">
                  <FontAwesomeIcon
                    icon={faShieldHalved}
                    className="w-3.5 h-3.5 mt-0.5 text-[#6EE7B7] shrink-0"
                  />
                  <span>
                    Pastikan nama penerima pada layar konfirmasi aplikasi
                    pembayaranmu adalah{" "}
                    <strong className="text-white">
                      PT Mowel AI Indonesia
                    </strong>{" "}
                    dengan nominal{" "}
                    <strong className="font-mono text-[#C5F154]">
                      {formatCurrency(selectedQuota.priceIdr, "IDR")}
                    </strong>
                    .
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {/* Network Selector Tabs Inside Modal */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#D8DFD0]">
                      Jaringan Pengiriman
                    </span>
                    <span className="text-[#8E9585]">
                      Estimasi masuk {selectedNetwork.eta}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {USDT_NETWORKS.map((net) => {
                      const active = net.id === selectedNetwork.id;
                      return (
                        <button
                          key={net.id}
                          type="button"
                          aria-pressed={active}
                          onClick={() => {
                            setSelectedNetworkId(net.id);
                            setCopiedAddress(false);
                          }}
                          className={`py-2 px-2.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? "border-[#6EE7B7] bg-[#121C16] text-[#6EE7B7]"
                              : "border-white/[0.08] bg-[#0B0D09] text-[#9FA696] hover:text-white hover:border-white/25"
                          }`}
                        >
                          {net.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Scannable QR Code + Exact Transfer Amount */}
                <div className="rounded-xl border border-white/[0.08] bg-[#0B0D09] p-4 flex flex-col sm:flex-row items-center gap-5">
                  <div className="shrink-0 space-y-2 text-center">
                    <div className="w-36 h-36 rounded-xl bg-white p-2.5 flex items-center justify-center mx-auto">
                      <QRCodeSVG
                        value={selectedNetwork.address}
                        size={124}
                        bgColor="#FFFFFF"
                        fgColor="#0B0D09"
                        level="M"
                      />
                    </div>
                    <p className="text-[11px] font-mono text-[#8E9585]">
                      Scan QR {selectedNetwork.label}
                    </p>
                  </div>

                  <div className="flex-1 min-w-0 w-full space-y-3 text-center sm:text-left">
                    <div className="space-y-1">
                      <p className="text-xs text-[#8E9585]">
                        Jumlah Transfer Tepat
                      </p>
                      <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2.5">
                        <p className="text-2xl sm:text-[26px] font-extrabold font-mono tabular-nums text-[#6EE7B7]">
                          {activeUsdtAmount.toFixed(2)} USDT
                        </p>
                        <button
                          type="button"
                          onClick={handleCopyAmount}
                          aria-label="Salin nominal USDT"
                          className="px-2.5 py-1 rounded-lg border border-white/10 bg-[#121510] text-[11px] font-semibold text-[#D8DFD0] hover:border-[#6EE7B7]/40 hover:text-[#6EE7B7] transition-colors cursor-pointer inline-flex items-center gap-1"
                        >
                          <FontAwesomeIcon
                            icon={copiedAmount ? faCheck : faCopy}
                            className="w-2.5 h-2.5"
                          />
                          <span>{copiedAmount ? "Tersalin" : "Salin"}</span>
                        </button>
                      </div>
                      <p className="text-xs font-mono tabular-nums text-[#8E9585]">
                        Setara {formatCurrency(selectedQuota.priceIdr, "IDR")} · 1
                        USDT = Rp {IDR_PER_USD.toLocaleString("id-ID")}
                      </p>
                    </div>

                    <p className="text-[11px] text-[#9FA696] leading-relaxed">
                      Transfer nominal persis hingga dua desimal agar sistem
                      otomatis mencocokkan transaksi wallet kamu.
                    </p>
                  </div>
                </div>

                {/* Deposit Wallet Address */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#D8DFD0]">
                      Alamat Wallet Deposit ({selectedNetwork.chainName})
                    </span>
                    <span className="font-mono text-[11px] text-[#6EE7B7]">
                      {selectedNetwork.tokenStandard}
                    </span>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#0B0D09] p-3.5 flex items-center justify-between gap-3">
                    <span className="font-mono text-xs text-white break-all select-all">
                      {selectedNetwork.address}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyAddress}
                      aria-label="Salin alamat wallet USDT"
                      className="px-3 py-1.5 rounded-lg border border-white/10 bg-[#121510] text-xs font-semibold text-[#C5F154] hover:border-[#C5F154]/40 transition-colors shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                    >
                      <FontAwesomeIcon
                        icon={copiedAddress ? faCheck : faCopy}
                        className="w-3 h-3"
                      />
                      <span>{copiedAddress ? "Tersalin" : "Salin Alamat"}</span>
                    </button>
                  </div>
                </div>

                {/* General Payment Details Table */}
                <div className="rounded-xl border border-white/[0.08] bg-[#0B0D09] px-4 divide-y divide-white/[0.06] text-xs">
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Aset &amp; Jaringan</span>
                    <span className="font-semibold text-white text-right">
                      USDT · {selectedNetwork.chainName}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Kontrak Token</span>
                    <span className="font-mono text-[#C6CEC0] text-right">
                      {selectedNetwork.contractSnippet}
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Konfirmasi Minimum</span>
                    <span className="font-mono tabular-nums text-white text-right">
                      {selectedNetwork.confirmations} ({selectedNetwork.eta})
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Kuota Token Diterima</span>
                    <span className="font-mono font-bold tabular-nums text-[#C5F154] text-right">
                      {selectedQuota.tokenLabel} · {VALIDITY_DAYS} hari
                    </span>
                  </div>
                  <div className="py-2.5 flex items-center justify-between gap-3">
                    <span className="text-[#8E9585]">Biaya Layanan</span>
                    <span className="font-semibold text-[#6EE7B7] text-right">
                      Rp 0 (Gas fee dari pengirim)
                    </span>
                  </div>
                </div>

                {/* Network Verification Notice */}
                <div className="rounded-xl border border-[#FDBA74]/25 bg-[#1B150E] px-3.5 py-2.5 flex items-start gap-2.5 text-[11px] leading-relaxed text-[#FDBA74]">
                  <FontAwesomeIcon
                    icon={faTriangleExclamation}
                    className="w-3.5 h-3.5 mt-0.5 shrink-0"
                  />
                  <span>
                    Pastikan jaringan pengirim adalah{" "}
                    <strong className="text-white">
                      {selectedNetwork.chainName}
                    </strong>{" "}
                    dan hanya kirim aset USDT. Pengiriman melalui jaringan lain
                    berisiko tidak terdeteksi.
                  </span>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1">
              <button
                type="button"
                onClick={handleConfirmPayment}
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-full bg-[#C5F154] text-[#0B0D09] text-xs font-extrabold hover:bg-[#d3f774] transition-colors cursor-pointer"
              >
                <FontAwesomeIcon icon={faShieldHalved} className="w-3.5 h-3.5" />
                <span>
                  {paymentTab === "QRIS"
                    ? "Konfirmasi Pembayaran QRIS"
                    : "Saya Sudah Transfer · Konfirmasi"}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setPaymentModalOpen(false)}
                className="w-full py-2 rounded-full border border-white/15 text-xs text-[#D8DFD0] hover:border-white/30 transition-colors cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </UserShell>
  );
}
