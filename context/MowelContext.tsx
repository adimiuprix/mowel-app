"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Currency } from "@/lib/mowel-data";
import { authClient } from "@/lib/auth-client";

export type PaymentMethodType = "QRIS" | "USDT";

export interface DepositTierMeta {
  tierId: string;
  tierName: string;
  validityDays: number;
  tokenAmountLabel?: string;
  method?: PaymentMethodType;
  network?: string;
  usdtAmount?: number;
}

export interface DepositRecord {
  id: string;
  amountIdr: number;
  method: PaymentMethodType;
  network?: string;
  usdtAmount?: number;
  status: "Berhasil";
  createdAt: string;
  expiresAt?: string;
  validityDays?: number;
  tierId?: string;
  tierName?: string;
  tokenAmountLabel?: string;
  remainingIdr?: number;
  lockStatus?: "Aktif" | "Locked";
  description?: string;
}

export interface UserSession {
  name: string;
  email: string;
}

export interface ApiKeyItem {
  id: string;
  name: string;
  prefix: string;
  createdAt: string;
  lastUsed: string;
  spentIdr: number;
  limitIdr: number | null;
  active: boolean;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  model: string;
  provider: string;
  keyName: string;
  tokensIn: number;
  tokensOut: number;
  latencyMs: number;
  ttftMs: number;
  costIdr: number;
  status: 200 | 429 | 402;
  cached: boolean;
  finishReason: string;
}

export type RoutingStrategy = "balanced" | "price" | "latency" | "throughput";

export interface RoutingPreferences {
  strategy: RoutingStrategy;
  fallbackEnabled: boolean;
  fallbackChain: string[];
  zeroDataRetention: boolean;
  promptCaching: boolean;
  allowedProviders: Record<string, boolean>;
}

const INITIAL_API_KEYS: ApiKeyItem[] = [
  {
    id: "key-1",
    name: "Mowel Primary Key",
    prefix: "sk-mowel-v1-8f2a...94c1",
    createdAt: "12 Des 2026",
    lastUsed: "Siap dipakai",
    spentIdr: 0,
    limitIdr: null,
    active: true,
  },
];

const INITIAL_ACTIVITY_LOGS: ActivityLogItem[] = [
  {
    id: "gen_mowel_91a8f2c0",
    timestamp: "12 Des 2026, 09:42:18",
    model: "claude-sonnet-4-5",
    provider: "Anthropic",
    keyName: "Claude Code Terminal",
    tokensIn: 14820,
    tokensOut: 2140,
    latencyMs: 1420,
    ttftMs: 310,
    costIdr: 1225,
    status: 200,
    cached: true,
    finishReason: "stop",
  },
  {
    id: "gen_mowel_88b31e4a",
    timestamp: "12 Des 2026, 09:38:04",
    model: "openai/gpt-5-2",
    provider: "OpenAI",
    keyName: "Produksi Web App",
    tokensIn: 6200,
    tokensOut: 1850,
    latencyMs: 1180,
    ttftMs: 280,
    costIdr: 544,
    status: 200,
    cached: false,
    finishReason: "stop",
  },
  {
    id: "gen_mowel_72c490d1",
    timestamp: "12 Des 2026, 09:21:55",
    model: "google/gemini-3-pro",
    provider: "Google",
    keyName: "Produksi Web App",
    tokensIn: 32400,
    tokensOut: 4120,
    latencyMs: 1890,
    ttftMs: 410,
    costIdr: 1142,
    status: 200,
    cached: true,
    finishReason: "stop",
  },
  {
    id: "gen_mowel_69f102b8",
    timestamp: "12 Des 2026, 08:54:12",
    model: "deepseek/deepseek-v3-2",
    provider: "DeepSeek",
    keyName: "Cline VSCode Workspace",
    tokensIn: 18900,
    tokensOut: 3400,
    latencyMs: 960,
    ttftMs: 220,
    costIdr: 146,
    status: 200,
    cached: false,
    finishReason: "stop",
  },
  {
    id: "gen_mowel_54e02a7c",
    timestamp: "12 Des 2026, 08:17:40",
    model: "claude-opus-4-5",
    provider: "Anthropic",
    keyName: "Claude Code Terminal",
    tokensIn: 9400,
    tokensOut: 1620,
    latencyMs: 2340,
    ttftMs: 520,
    costIdr: 1400,
    status: 200,
    cached: false,
    finishReason: "stop",
  },
  {
    id: "gen_mowel_41d88c3e",
    timestamp: "11 Des 2026, 22:11:09",
    model: "claude-sonnet-4-5",
    provider: "Anthropic",
    keyName: "Claude Code Terminal",
    tokensIn: 11200,
    tokensOut: 0,
    latencyMs: 410,
    ttftMs: 410,
    costIdr: 0,
    status: 429,
    cached: false,
    finishReason: "rate_limit",
  },
  {
    id: "gen_mowel_38a72f19",
    timestamp: "11 Des 2026, 21:45:33",
    model: "openai/gpt-5-2",
    provider: "OpenAI",
    keyName: "Produksi Web App",
    tokensIn: 4800,
    tokensOut: 980,
    latencyMs: 890,
    ttftMs: 245,
    costIdr: 349,
    status: 200,
    cached: true,
    finishReason: "stop",
  },
  {
    id: "gen_mowel_25b19e04",
    timestamp: "11 Des 2026, 19:03:51",
    model: "google/gemini-3-pro",
    provider: "Google",
    keyName: "Cline VSCode Workspace",
    tokensIn: 21000,
    tokensOut: 2800,
    latencyMs: 1650,
    ttftMs: 360,
    costIdr: 756,
    status: 200,
    cached: false,
    finishReason: "stop",
  },
];

const INITIAL_DEPOSITS: DepositRecord[] = [];

interface MowelContextValue {
  currency: Currency;
  setCurrency: (next: Currency) => void;
  balanceIdr: number;
  lockedBalanceIdr: number;
  deposits: DepositRecord[];
  addDeposit: (
    amountIdr: number,
    description?: string,
    tierMeta?: DepositTierMeta
  ) => void;
  user: UserSession | null;
  loginUser: (session: UserSession) => void;
  logoutUser: () => void;
  updateProfileName: (name: string) => void;
  apiKeys: ApiKeyItem[];
  createApiKey: (input: {
    name: string;
    limitIdr: number | null;
  }) => { item: ApiKeyItem; rawKey: string };
  toggleApiKey: (id: string) => void;
  updateApiKeyLimit: (id: string, limitIdr: number | null) => void;
  deleteApiKey: (id: string) => void;
  activityLogs: ActivityLogItem[];
  addActivityLog: (entry: Omit<ActivityLogItem, "id" | "timestamp">) => void;
  routing: RoutingPreferences;
  setRouting: (next: RoutingPreferences) => void;
  autoTopupEnabled: boolean;
  setAutoTopupEnabled: (val: boolean) => void;
}

const MowelContext = createContext<MowelContextValue | null>(null);

export function MowelProvider({ children }: { children: ReactNode }) {
  const { data: session } = authClient.useSession();
  const [currency, setCurrency] = useState<Currency>("IDR");
  const [balanceIdr, setBalanceIdr] = useState<number>(0);
  const [deposits, setDeposits] = useState<DepositRecord[]>(INITIAL_DEPOSITS);
  const [userOverride, setUserOverride] = useState<UserSession | null | undefined>(
    undefined
  );

  const user = useMemo<UserSession | null>(() => {
    if (userOverride !== undefined) {
      return userOverride;
    }
    if (session?.user) {
      return {
        name: session.user.name || session.user.email,
        email: session.user.email,
      };
    }
    return null;
  }, [session, userOverride]);
  const [apiKeys, setApiKeys] = useState<ApiKeyItem[]>(INITIAL_API_KEYS);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>(
    INITIAL_ACTIVITY_LOGS
  );
  const [autoTopupEnabled, setAutoTopupEnabled] = useState<boolean>(false);
  const [routing, setRouting] = useState<RoutingPreferences>({
    strategy: "balanced",
    fallbackEnabled: true,
    fallbackChain: [
      "claude-sonnet-4-5",
      "openai/gpt-5-2",
      "deepseek/deepseek-v3-2",
    ],
    zeroDataRetention: true,
    promptCaching: true,
    allowedProviders: {
      Anthropic: true,
      OpenAI: true,
      Google: true,
      DeepSeek: true,
    },
  });

  const addDeposit = useCallback(
    (
      amountIdr: number,
      description = "Top-up saldo PAYG",
      tierMeta?: DepositTierMeta
    ) => {
      const now = new Date();
      const validityDays = tierMeta?.validityDays ?? 30;
      const expiryDate = new Date(
        now.getTime() + validityDays * 24 * 60 * 60 * 1000
      );
      const formatTs = (d: Date) =>
        d.toLocaleString("id-ID", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });

      const method: PaymentMethodType = tierMeta?.method ?? "QRIS";
      const idPrefix = method === "USDT" ? "USDT" : "QRIS";

      const newRecord: DepositRecord = {
        id: `${idPrefix}-${Math.floor(100000 + Math.random() * 900000)}`,
        amountIdr,
        method,
        network: tierMeta?.network,
        usdtAmount: tierMeta?.usdtAmount,
        status: "Berhasil",
        createdAt: formatTs(now),
        expiresAt: formatTs(expiryDate),
        validityDays,
        tierId: tierMeta?.tierId,
        tierName: tierMeta?.tierName ?? "Top-Up PAYG",
        tokenAmountLabel: tierMeta?.tokenAmountLabel,
        remainingIdr: amountIdr,
        lockStatus: "Aktif",
        description,
      };
      setDeposits((prev) => [newRecord, ...prev]);
      setBalanceIdr((prev) => prev + amountIdr);
    },
    []
  );

  const lockedBalanceIdr = useMemo(
    () =>
      deposits.reduce(
        (sum, d) =>
          d.lockStatus === "Locked"
            ? sum + (d.remainingIdr ?? d.amountIdr)
            : sum,
        0
      ),
    [deposits]
  );

  const loginUser = useCallback((nextSession: UserSession) => {
    setUserOverride(nextSession);
  }, []);

  const logoutUser = useCallback(() => {
    setUserOverride(null);
    void authClient.signOut();
  }, []);

  const updateProfileName = useCallback(
    (name: string) => {
      setUserOverride((prev) => {
        const base = prev ?? (session?.user ? { name: session.user.name || session.user.email, email: session.user.email } : null);
        return base ? { ...base, name } : { name, email: "" };
      });
    },
    [session]
  );

  const createApiKey = (input: { name: string; limitIdr: number | null }) => {
    const randHex = Array.from({ length: 24 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");
    const rawKey = `sk-mowel-v1-${randHex}`;
    const prefix = `sk-mowel-v1-${randHex.slice(0, 4)}...${randHex.slice(-4)}`;
    const newItem: ApiKeyItem = {
      id: `key-${Date.now()}`,
      name: input.name,
      prefix,
      createdAt: "Baru saja",
      lastUsed: "Belum dipakai",
      spentIdr: 0,
      limitIdr: input.limitIdr,
      active: true,
    };
    setApiKeys((prev) => [newItem, ...prev]);
    return { item: newItem, rawKey };
  };

  const toggleApiKey = (id: string) => {
    setApiKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, active: !k.active } : k))
    );
  };

  const updateApiKeyLimit = (id: string, limitIdr: number | null) => {
    setApiKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, limitIdr } : k))
    );
  };

  const deleteApiKey = (id: string) => {
    setApiKeys((prev) => prev.filter((k) => k.id !== id));
  };

  const addActivityLog = (entry: Omit<ActivityLogItem, "id" | "timestamp">) => {
    const randHex = Array.from({ length: 8 }, () =>
      Math.floor(Math.random() * 16).toString(16)
    ).join("");
    const timestamp = new Date().toLocaleString("id-ID", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    const newLog: ActivityLogItem = {
      ...entry,
      id: `gen_mowel_${randHex}`,
      timestamp,
    };
    setActivityLogs((prev) => [newLog, ...prev]);
  };

  const value = useMemo(
    () => ({
      currency,
      setCurrency,
      balanceIdr,
      lockedBalanceIdr,
      deposits,
      addDeposit,
      user,
      loginUser,
      logoutUser,
      updateProfileName,
      apiKeys,
      createApiKey,
      toggleApiKey,
      updateApiKeyLimit,
      deleteApiKey,
      activityLogs,
      addActivityLog,
      routing,
      setRouting,
      autoTopupEnabled,
      setAutoTopupEnabled,
    }),
    [
      currency,
      balanceIdr,
      lockedBalanceIdr,
      deposits,
      addDeposit,
      user,
      loginUser,
      logoutUser,
      updateProfileName,
      apiKeys,
      activityLogs,
      routing,
      autoTopupEnabled,
    ]
  );

  return <MowelContext.Provider value={value}>{children}</MowelContext.Provider>;
}

export function useMowel() {
  const ctx = useContext(MowelContext);
  if (!ctx) {
    throw new Error("useMowel must be used inside MowelProvider");
  }
  return ctx;
}
