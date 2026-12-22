"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faClockRotateLeft,
  faComments,
  faCopy,
  faEye,
  faEyeSlash,
  faPaperPlane,
  faPlus,
  faRobot,
  faSliders,
  faSquare,
  faTerminal,
  faTrash,
  faTriangleExclamation,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import { useMowel } from "@/context/MowelContext";
import { AI_MODELS, formatCurrency } from "@/lib/mowel-data";

interface PlaygroundModelOption {
  id: string;
  name: string;
  provider: string;
  badgeChar: string;
  badgeColor: string;
  contextWindow: string;
  supportsVision: boolean;
  inputIdrPerMillion: number;
  outputIdrPerMillion: number;
  liveReady: boolean;
}

const PLAYGROUND_MODELS: PlaygroundModelOption[] = [
  {
    id: "gemini-4-hydrogen",
    name: "Gemini 4 Hydrogen [Live]",
    provider: "Google",
    badgeChar: "G",
    badgeColor: "#C5F154",
    contextWindow: "1M",
    supportsVision: true,
    inputIdrPerMillion: 8000,
    outputIdrPerMillion: 32000,
    liveReady: true,
  },
  {
    id: "gemini-3.5-flash-lite",
    name: "Gemini 3.5 Flash Lite [Live]",
    provider: "Google",
    badgeChar: "G",
    badgeColor: "#6EE7B7",
    contextWindow: "1M",
    supportsVision: true,
    inputIdrPerMillion: 3500,
    outputIdrPerMillion: 14000,
    liveReady: true,
  },
  ...AI_MODELS.map((m) => ({
    id: m.id,
    name: `${m.name} [${m.provider}]`,
    provider: m.provider,
    badgeChar: m.badgeChar,
    badgeColor: m.badgeColor,
    contextWindow: m.contextWindow,
    supportsVision: m.inputs.includes("Gambar"),
    inputIdrPerMillion: m.inputIdrPerMillion,
    outputIdrPerMillion: m.outputIdrPerMillion,
    liveReady: false,
  })),
];

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  modelId: string;
  modelName: string;
  timestamp: string;
  tokensIn?: number;
  tokensOut?: number;
  latencyMs?: number;
  costIdr?: number;
  isStreaming?: boolean;
}

interface ChatSessionRecord {
  id: string;
  title: string;
  modelId: string;
  systemPrompt: string;
  temperature: number;
  updatedAt: string;
  messages: ChatMessage[];
}

let idSeq = 0;
function nextId(prefix: string): string {
  idSeq += 1;
  return `${prefix}-${idSeq}`;
}

function getTimeLabel(): string {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function parseCodeBlocks(
  text: string
): Array<{ type: "text" | "code"; lang?: string; content: string }> {
  const parts: Array<{ type: "text" | "code"; lang?: string; content: string }> =
    [];
  const regex = /```([a-zA-Z0-9_-]*)\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({
        type: "text",
        content: text.slice(lastIndex, match.index),
      });
    }
    parts.push({
      type: "code",
      lang: match[1] || "code",
      content: match[2].replace(/\n$/, ""),
    });
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({
      type: "text",
      content: text.slice(lastIndex),
    });
  }

  return parts.length > 0 ? parts : [{ type: "text", content: text }];
}

export default function UserPlaygroundPage() {
  const { currency, apiKeys, addActivityLog } = useMowel();

  const [selectedModelId, setSelectedModelId] =
    useState<string>("gemini-4-hydrogen");
  const [temperature, setTemperature] = useState<number>(0.7);
  const [systemPrompt, setSystemPrompt] = useState<string>("");
  const [selectedKeyId, setSelectedKeyId] = useState<string>(
    apiKeys[0]?.id ?? "key-1"
  );
  const [settingsOpen, setSettingsOpen] = useState<boolean>(false);

  const [sessions, setSessions] = useState<ChatSessionRecord[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>(() =>
    nextId("chat")
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const activeModel =
    PLAYGROUND_MODELS.find((m) => m.id === selectedModelId) ??
    PLAYGROUND_MODELS[0];

  const activeKey =
    apiKeys.find((k) => k.id === selectedKeyId) ??
    apiKeys[0] ?? {
      id: "key-1",
      name: "Mowel Primary Key",
      prefix: "sk-mowel-v1-...",
    };

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const handleSelectModel = (modelId: string) => {
    setSelectedModelId(modelId);
    setErrorMsg(null);
  };

  const syncCurrentSessionToHistory = (nextMessages: ChatMessage[]) => {
    if (nextMessages.length === 0) return;
    const firstUser = nextMessages.find((m) => m.role === "user");
    const title = firstUser
      ? firstUser.content.slice(0, 38) +
        (firstUser.content.length > 38 ? "..." : "")
      : "Percakapan Baru";
    const updatedAt = getTimeLabel();

    setSessions((prev) => {
      const exists = prev.some((s) => s.id === activeSessionId);
      const record: ChatSessionRecord = {
        id: activeSessionId,
        title,
        modelId: selectedModelId,
        systemPrompt,
        temperature,
        updatedAt,
        messages: nextMessages,
      };
      if (exists) {
        return prev.map((s) => (s.id === activeSessionId ? record : s));
      }
      return [record, ...prev];
    });
  };

  const handleNewChat = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
    setErrorMsg(null);
    setInput("");
    setActiveSessionId(nextId("chat"));
    setMessages([]);
  };

  const handleLoadSession = (session: ChatSessionRecord) => {
    if (isStreaming) return;
    setActiveSessionId(session.id);
    setSelectedModelId(session.modelId);
    setSystemPrompt(session.systemPrompt);
    setTemperature(session.temperature);
    setMessages(session.messages);
    setErrorMsg(null);
  };

  const handleDeleteSession = (sessionId: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== sessionId));
    if (activeSessionId === sessionId) {
      setActiveSessionId(nextId("chat"));
      setMessages([]);
    }
  };

  const handleStopStreaming = () => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    setIsStreaming(false);
    setMessages((prev) => {
      const updated = prev.map((m) =>
        m.isStreaming ? { ...m, isStreaming: false } : m
      );
      syncCurrentSessionToHistory(updated);
      return updated;
    });
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((cur) => (cur === key ? null : cur));
      }, 1500);
    } catch {
      setCopiedId(null);
    }
  };

  const sendPrompt = async (promptText?: string) => {
    const content = (promptText ?? input).trim();
    if (!content || isStreaming) return;

    setErrorMsg(null);
    if (!promptText) {
      setInput("");
    }

    const nowTime = getTimeLabel();

    const userMsg: ChatMessage = {
      id: nextId("user"),
      role: "user",
      content,
      modelId: activeModel.id,
      modelName: activeModel.name,
      timestamp: nowTime,
    };

    const assistantId = nextId("assistant");
    const assistantPlaceholder: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      modelId: activeModel.id,
      modelName: activeModel.name,
      timestamp: nowTime,
      isStreaming: true,
    };

    const historyForApi = [...messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const initialMessages = [...messages, userMsg, assistantPlaceholder];
    setMessages(initialMessages);
    syncCurrentSessionToHistory([...messages, userMsg]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch("/api/playground", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          model: activeModel.id,
          messages: historyForApi,
          systemInstruction: systemPrompt,
          temperature,
        }),
      });

      if (!response.ok) {
        let errMessage = `Gagal menjalankan model (HTTP ${response.status}).`;
        try {
          const data = (await response.json()) as { error?: string };
          if (data.error) errMessage = data.error;
        } catch {
          // ignore JSON parse failure
        }
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setErrorMsg(errMessage);
        setIsStreaming(false);
        return;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error("Stream respons tidak tersedia.");
      }

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed) continue;

          try {
            const event = JSON.parse(trimmed) as
              | { type: "delta"; text: string }
              | {
                  type: "done";
                  usage: {
                    tokensIn: number;
                    tokensOut: number;
                    latencyMs: number;
                    ttftMs: number;
                  };
                }
              | { type: "error"; error: string };

            if (event.type === "delta") {
              const deltaText = event.text;
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId
                    ? { ...m, content: m.content + deltaText }
                    : m
                )
              );
            } else if (event.type === "done") {
              const { tokensIn, tokensOut, latencyMs, ttftMs } = event.usage;
              const estCostIdr = Math.round(
                (tokensIn / 1_000_000) * activeModel.inputIdrPerMillion +
                  (tokensOut / 1_000_000) * activeModel.outputIdrPerMillion
              );

              setMessages((prev) => {
                const finished = prev.map((m) =>
                  m.id === assistantId
                    ? {
                        ...m,
                        isStreaming: false,
                        tokensIn,
                        tokensOut,
                        latencyMs,
                        costIdr: estCostIdr,
                      }
                    : m
                );
                syncCurrentSessionToHistory(finished);
                return finished;
              });

              addActivityLog({
                model: activeModel.id,
                provider: activeModel.provider,
                keyName: activeKey.name,
                tokensIn,
                tokensOut,
                latencyMs,
                ttftMs,
                costIdr: estCostIdr,
                status: 200,
                cached: false,
                finishReason: "stop",
              });
            } else if (event.type === "error") {
              setErrorMsg(event.error);
              setMessages((prev) =>
                prev.map((m) =>
                  m.id === assistantId ? { ...m, isStreaming: false } : m
                )
              );
            }
          } catch {
            // ignore malformed line
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setMessages((prev) => prev.filter((m) => m.id !== assistantId));
        setErrorMsg(
          err instanceof Error
            ? err.message
            : "Terjadi kesalahan saat menghubungi endpoint Playground."
        );
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
      setMessages((prev) =>
        prev.map((m) => (m.isStreaming ? { ...m, isStreaming: false } : m))
      );
    }
  };

  const handleTextareaKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      void sendPrompt();
    }
  };

  return (
    <UserShell
      pageTitle="Playground"
      pageSubtitle="Uji prompt agent AI secara langsung dengan kontrol model, temperature, system prompt, dan riwayat percakapan."
    >
      <div className="space-y-3">
        {/* 1. Top Bar: [Icon] CHAT AI [N MODEL]  ---  [SETTING] [+ CHAT BARU] */}
        <div className="rounded-xl border border-white/[0.1] bg-[#121510] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 rounded-lg bg-[#C5F154] text-[#0B0D09] flex items-center justify-center shrink-0">
              <FontAwesomeIcon icon={faComments} className="w-4 h-4" />
            </span>
            <span className="text-xs font-extrabold tracking-[0.08em] text-white uppercase">
              CHAT AI
            </span>
            <span className="px-2.5 py-1 rounded bg-[#0B0D09] border border-white/15 text-[10px] font-mono font-bold tracking-wider text-[#C5F154] uppercase">
              {PLAYGROUND_MODELS.length} MODEL
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setSettingsOpen((prev) => !prev)}
              aria-expanded={settingsOpen}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer ${
                settingsOpen
                  ? "bg-[#C5F154] text-[#0B0D09] border-[#C5F154]"
                  : "bg-[#192013] text-[#C5F154] border-[#C5F154]/40 hover:bg-[#232D19]"
              }`}
            >
              <FontAwesomeIcon icon={faSliders} className="w-3 h-3" />
              <span>Setting</span>
            </button>

            <button
              type="button"
              onClick={handleNewChat}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#C5F154] text-[#0B0D09] text-xs font-bold uppercase tracking-wider hover:bg-[#d3f774] transition-colors cursor-pointer"
            >
              <FontAwesomeIcon icon={faPlus} className="w-3 h-3" />
              <span>Chat Baru</span>
            </button>
          </div>
        </div>

        {/* 2. Toggleable 3-Column Settings Strip (Hidden by default, opens on Setting click) */}
        {settingsOpen && (
          <div className="rounded-xl border border-[#C5F154]/30 bg-[#121510] p-4 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Col 1: MODEL */}
            <div className="lg:col-span-4 space-y-1.5">
              <label
                htmlFor="playground-model-select"
                className="block text-[10px] font-bold tracking-[0.1em] text-[#8E9585] uppercase"
              >
                Model
              </label>
              <select
                id="playground-model-select"
                value={selectedModelId}
                onChange={(e) => handleSelectModel(e.target.value)}
                className="w-full h-10 px-3 rounded-lg border border-white/15 bg-[#0B0D09] text-xs font-semibold text-white focus:outline-none focus:border-[#C5F154]"
              >
                {PLAYGROUND_MODELS.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
              <p className="flex items-center gap-1.5 text-[11px] text-[#6E7566]">
                <FontAwesomeIcon
                  icon={activeModel.supportsVision ? faEye : faEyeSlash}
                  className="w-3 h-3"
                />
                <span>
                  {activeModel.supportsVision
                    ? `Mendukung teks & multimodal · Ctx ${activeModel.contextWindow}`
                    : "Tidak mendukung gambar (khusus teks)."}
                </span>
              </p>
            </div>

            {/* Col 2: MODEL TEMPERATURE SLIDER */}
            <div className="lg:col-span-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="playground-temperature-slider"
                  className="text-[10px] font-bold tracking-[0.1em] text-[#8E9585] uppercase"
                >
                  Temperature
                </label>
                <span className="px-2 py-0.5 rounded bg-[#0B0D09] border border-[#C5F154]/30 font-mono text-xs font-bold tabular-nums text-[#C5F154]">
                  {temperature.toFixed(2)}
                </span>
              </div>

              <div className="relative h-6 flex items-center">
                <div className="absolute inset-x-0 h-1.5 rounded-full bg-white/15 pointer-events-none overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C5F154]"
                    style={{ width: `${(temperature / 2) * 100}%` }}
                  />
                </div>
                <input
                  id="playground-temperature-slider"
                  type="range"
                  min={0}
                  max={2}
                  step={0.01}
                  value={temperature}
                  onChange={(e) => setTemperature(parseFloat(e.target.value))}
                  aria-label="Model Temperature"
                  className="relative z-10 w-full mowel-slider mowel-slider-transparent"
                />
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono tabular-nums text-[#6E7566]">
                <span>0.0</span>
                <span>1.0</span>
                <span>2.0</span>
              </div>
            </div>

            {/* Col 3: SYSTEM PROMPT */}
            <div className="lg:col-span-4 space-y-1.5">
              <label
                htmlFor="playground-system-prompt"
                className="block text-[10px] font-bold tracking-[0.1em] text-[#8E9585] uppercase"
              >
                System Prompt
              </label>
              <input
                id="playground-system-prompt"
                type="text"
                value={systemPrompt}
                onChange={(e) => setSystemPrompt(e.target.value)}
                placeholder="cth: Jawab singkat & padat"
                className="w-full h-10 px-3 rounded-lg border border-white/15 bg-[#0B0D09] text-xs text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
              />
              <div className="flex items-center justify-between gap-2 text-[10px] text-[#6E7566]">
                <select
                  value={selectedKeyId}
                  onChange={(e) => setSelectedKeyId(e.target.value)}
                  aria-label="Pilih API Key pelacakan"
                  className="bg-transparent text-[#8E9585] hover:text-white focus:outline-none cursor-pointer"
                >
                  {apiKeys.map((k) => (
                    <option key={k.id} value={k.id} className="bg-[#0B0D09]">
                      Key: {k.name}
                    </option>
                  ))}
                </select>
                <span>
                  {formatCurrency(activeModel.inputIdrPerMillion, currency)}/1M in
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 3. Main Split Workspace: Left RIWAYAT CHAT + Right Chat Canvas & Composer */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-stretch min-h-[540px]">
          {/* Left Panel: RIWAYAT CHAT */}
          <aside className="lg:col-span-3 rounded-xl border border-white/[0.1] bg-[#121510] flex flex-col overflow-hidden">
            <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-2 text-[10px] font-bold tracking-[0.12em] text-[#8E9585] uppercase">
              <FontAwesomeIcon icon={faClockRotateLeft} className="w-3 h-3" />
              <span>Riwayat Chat</span>
            </div>

            {sessions.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-2 min-h-[220px]">
                <FontAwesomeIcon
                  icon={faComments}
                  className="w-5 h-5 text-[#6E7566]"
                />
                <p className="text-xs text-[#8E9585]">Belum ada percakapan.</p>
              </div>
            ) : (
              <div className="flex-1 overflow-y-auto p-2 space-y-1.5 max-h-[500px]">
                {sessions.map((s) => {
                  const isActive = s.id === activeSessionId;
                  return (
                    <div
                      key={s.id}
                      className={`group rounded-lg border p-2.5 flex items-start justify-between gap-2 transition-colors ${
                        isActive
                          ? "border-[#C5F154]/50 bg-[#171C12]"
                          : "border-white/[0.06] bg-[#0B0D09] hover:border-white/20"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleLoadSession(s)}
                        className="flex-1 text-left min-w-0 cursor-pointer"
                      >
                        <p className="text-xs font-semibold text-white truncate">
                          {s.title}
                        </p>
                        <p className="mt-0.5 text-[10px] font-mono text-[#6E7566] truncate">
                          {s.modelId} · {s.updatedAt}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteSession(s.id)}
                        aria-label="Hapus percakapan"
                        className="text-[#6E7566] hover:text-[#FB9274] opacity-70 group-hover:opacity-100 p-1 cursor-pointer"
                      >
                        <FontAwesomeIcon icon={faTrash} className="w-2.5 h-2.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </aside>

          {/* Right Panel: Chat Canvas + Bottom Input Bar */}
          <section className="lg:col-span-9 rounded-xl border border-white/[0.1] bg-[#121510] flex flex-col overflow-hidden">
            {/* Message Thread Area */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 min-h-[420px] max-h-[520px]">
              {messages.length === 0 ? (
                <div className="h-full min-h-[380px] flex flex-col items-center justify-center text-center px-4 space-y-3">
                  <span className="w-11 h-11 rounded-xl border border-white/15 bg-[#0B0D09] flex items-center justify-center text-[#C5F154]">
                    <FontAwesomeIcon icon={faRobot} className="w-5 h-5" />
                  </span>
                  <div className="space-y-1">
                    <h2 className="text-sm font-extrabold tracking-wide text-white uppercase">
                      Mulai Chat Dengan AI
                    </h2>
                    <p className="text-xs text-[#8E9585]">
                      Tulis pesan di bawah, lalu tekan Enter. Model:{" "}
                      <span className="font-mono text-[#C5F154]">
                        {activeModel.id}
                      </span>
                    </p>
                  </div>
                </div>
              ) : (
                messages.map((msg) => {
                  const isUser = msg.role === "user";
                  const segments = isUser
                    ? [{ type: "text" as const, content: msg.content }]
                    : parseCodeBlocks(msg.content);

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col gap-1.5 ${
                        isUser ? "items-end" : "items-start"
                      }`}
                    >
                      <div
                        className={`w-full max-w-[92%] sm:max-w-[85%] rounded-xl border p-4 space-y-2.5 ${
                          isUser
                            ? "border-[#C5F154]/30 bg-[#171C12]"
                            : "border-white/[0.08] bg-[#0B0D09]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-3 text-[11px]">
                          <div className="flex items-center gap-2">
                            <span
                              className={`w-5 h-5 rounded flex items-center justify-center text-[10px] ${
                                isUser
                                  ? "bg-[#C5F154] text-[#0B0D09]"
                                  : "bg-white/10 text-[#6EE7B7]"
                              }`}
                            >
                              <FontAwesomeIcon
                                icon={isUser ? faUser : faTerminal}
                                className="w-2.5 h-2.5"
                              />
                            </span>
                            <span className="font-bold text-white">
                              {isUser ? "Kamu" : msg.modelName}
                            </span>
                          </div>
                          <span className="text-[10px] text-[#6E7566] tabular-nums">
                            {msg.timestamp}
                          </span>
                        </div>

                        {msg.isStreaming && !msg.content ? (
                          <div className="flex items-center gap-2 text-xs text-[#8E9585] py-1">
                            <span className="w-2 h-2 rounded-full bg-[#C5F154] animate-pulse" />
                            <span>AI sedang menjawab...</span>
                          </div>
                        ) : (
                          <div className="space-y-3 text-xs sm:text-[13px] leading-relaxed text-[#E4EAD9]">
                            {segments.map((seg, idx) =>
                              seg.type === "code" ? (
                                <div
                                  key={idx}
                                  className="rounded-lg border border-white/[0.08] bg-[#070906] overflow-hidden"
                                >
                                  <div className="px-3 py-1.5 border-b border-white/[0.06] bg-[#10130E] flex items-center justify-between text-[10px] text-[#8E9585]">
                                    <span className="font-mono uppercase">
                                      {seg.lang}
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        copyText(
                                          `${msg.id}-code-${idx}`,
                                          seg.content
                                        )
                                      }
                                      className="inline-flex items-center gap-1 text-[#C6CEC0] hover:text-white cursor-pointer"
                                    >
                                      <FontAwesomeIcon
                                        icon={
                                          copiedId === `${msg.id}-code-${idx}`
                                            ? faCheck
                                            : faCopy
                                        }
                                        className="w-2.5 h-2.5"
                                      />
                                      <span>
                                        {copiedId === `${msg.id}-code-${idx}`
                                          ? "Disalin"
                                          : "Salin"}
                                      </span>
                                    </button>
                                  </div>
                                  <pre className="p-3 font-mono text-[11px] leading-relaxed overflow-x-auto text-[#E4EAD9]">
                                    <code>{seg.content}</code>
                                  </pre>
                                </div>
                              ) : (
                                <p
                                  key={idx}
                                  className="whitespace-pre-wrap break-words"
                                >
                                  {seg.content}
                                </p>
                              )
                            )}
                            {msg.isStreaming && (
                              <span className="inline-block w-1.5 h-3.5 bg-[#C5F154] animate-pulse align-middle" />
                            )}
                          </div>
                        )}

                        {!isUser && !msg.isStreaming && msg.content && (
                          <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#6E7566]">
                            <div className="flex flex-wrap items-center gap-3 font-mono tabular-nums">
                              <span>
                                In {(msg.tokensIn ?? 0).toLocaleString("id-ID")}{" "}
                                · Out{" "}
                                {(msg.tokensOut ?? 0).toLocaleString("id-ID")}
                              </span>
                              {msg.latencyMs !== undefined && (
                                <span>
                                  {(msg.latencyMs / 1000).toFixed(2)}s
                                </span>
                              )}
                              {msg.costIdr !== undefined && (
                                <span className="text-[#C5F154]">
                                  ~
                                  {formatCurrency(msg.costIdr, currency, {
                                    decimalsUsd: 4,
                                  })}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                copyText(`msg-${msg.id}`, msg.content)
                              }
                              className="inline-flex items-center gap-1 text-[#8E9585] hover:text-white cursor-pointer"
                            >
                              <FontAwesomeIcon
                                icon={
                                  copiedId === `msg-${msg.id}`
                                    ? faCheck
                                    : faCopy
                                }
                                className="w-2.5 h-2.5"
                              />
                              <span>
                                {copiedId === `msg-${msg.id}`
                                  ? "Disalin"
                                  : "Salin"}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}

              {errorMsg && (
                <div className="rounded-lg border border-[#FB9274]/40 bg-[#231512] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#FB9274]">
                  <div className="flex items-start gap-2">
                    <FontAwesomeIcon
                      icon={faTriangleExclamation}
                      className="w-3.5 h-3.5 mt-0.5 shrink-0"
                    />
                    <span>{errorMsg}</span>
                  </div>
                  {!activeModel.liveReady && (
                    <button
                      type="button"
                      onClick={() => handleSelectModel("gemini-4-hydrogen")}
                      className="px-3 py-1.5 rounded-lg bg-[#C5F154] text-[#0B0D09] text-[11px] font-bold shrink-0 cursor-pointer"
                    >
                      Pakai Gemini 4 Hydrogen
                    </button>
                  )}
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Bottom Prompt Input Bar */}
            <div className="border-t border-white/[0.08] bg-[#0D100B] px-4 pt-3 pb-2.5 space-y-2">
              <div className="flex items-stretch gap-2.5">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleTextareaKeyDown}
                  rows={1}
                  placeholder="Tulis pesan... (Enter = kirim, Shift+Enter = baris baru)"
                  aria-label="Tulis pesan untuk AI"
                  className="flex-1 min-h-[42px] max-h-[120px] px-3.5 py-2.5 rounded-lg border border-white/15 bg-[#121510] text-xs sm:text-sm text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154] resize-none"
                />

                {isStreaming ? (
                  <button
                    type="button"
                    onClick={handleStopStreaming}
                    className="px-5 rounded-lg border border-[#FB9274]/40 bg-[#231512] text-xs font-bold uppercase tracking-wider text-[#FB9274] inline-flex items-center gap-2 hover:bg-[#2d1b17] shrink-0 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faSquare} className="w-3 h-3" />
                    <span>Stop</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!input.trim()}
                    onClick={() => void sendPrompt()}
                    className="px-5 rounded-lg bg-[#C5F154] text-[#0B0D09] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#d3f774] disabled:opacity-45 transition-colors shrink-0 cursor-pointer"
                  >
                    <FontAwesomeIcon icon={faPaperPlane} className="w-3 h-3" />
                    <span>Kirim</span>
                  </button>
                )}
              </div>

              <p className="text-center text-[10px] text-[#6E7566]">
                Memakai API Key Anda sendiri ({activeKey.prefix}). Token
                terpakai tercatat di Aktivitas.
              </p>
            </div>
          </section>
        </div>
      </div>
    </UserShell>
  );
}
