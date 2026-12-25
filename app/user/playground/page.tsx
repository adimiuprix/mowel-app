"use client";

import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faComments,
  faPlus,
  faSliders,
} from "@fortawesome/free-solid-svg-icons";
import UserShell from "@/components/UserShell";
import PlaygroundSettings from "@/app/user/playground/PlaygroundSettings";
import PlaygroundWorkspace from "@/app/user/playground/PlaygroundWorkspace";
import { useMowel } from "@/context/MowelContext";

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

// Helper functions for model data transformation
function getProviderColor(provider: string): string {
  const colorMap: Record<string, string> = {
    "openai": "#6EE7B7",
    "anthropic": "#C5F154",
    "google": "#FDBA74",
    "deepseek": "#60A5FA",
    "meta": "#FB9274",
    "mistral": "#C084FC",
    "cohere": "#F472B6",
  };
  return colorMap[provider.toLowerCase()] || "#8E9585";
}

function formatContextWindow(tokens: number | null): string {
  if (!tokens) return "N/A";
  if (tokens >= 1000000) return `${(tokens / 1000000).toFixed(1)}M`;
  if (tokens >= 1000) return `${(tokens / 1000).toFixed(0)}K`;
  return tokens.toString();
}

export default function UserPlaygroundPage() {
  const { currency, apiKeys, addActivityLog } = useMowel();

  const [playgroundModels, setPlaygroundModels] = useState<PlaygroundModelOption[]>([]);
  const [isLoadingModels, setIsLoadingModels] = useState(true);
  const [selectedModelId, setSelectedModelId] = useState<string>("");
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

  // Fetch models from API
  useEffect(() => {
    const fetchModels = async () => {
      try {
        setIsLoadingModels(true);
        const response = await fetch("/api/v1/models");
        const result = await response.json();
        
        if (result.data) {
          const transformedModels: PlaygroundModelOption[] = result.data.map((model: any) => ({
            id: model.name,
            name: `${model.displayName}`,
            provider: model.providerDisplayName || model.provider,
            badgeChar: (model.providerDisplayName || model.provider).charAt(0).toUpperCase(),
            badgeColor: getProviderColor(model.provider),
            contextWindow: formatContextWindow(model.contextWindow),
            supportsVision: model.supportsVision,
            inputIdrPerMillion: Math.round(model.inputPrice),
            outputIdrPerMillion: Math.round(model.outputPrice),
            liveReady: true,
          }));
          
          setPlaygroundModels(transformedModels);
          
          // Set default selected model
          if (transformedModels.length > 0) {
            setSelectedModelId(transformedModels[0].id);
          }
        }
      } catch (error) {
        console.error("Error fetching models:", error);
        setErrorMsg("Gagal memuat daftar model. Silakan refresh halaman.");
      } finally {
        setIsLoadingModels(false);
      }
    };

    fetchModels();
  }, []); // Run once on mount

  const activeModel =
    playgroundModels.find((m) => m.id === selectedModelId) ??
    playgroundModels[0] ?? {
      id: "",
      name: "Loading...",
      provider: "",
      badgeChar: "?",
      badgeColor: "#8E9585",
      contextWindow: "0",
      supportsVision: false,
      inputIdrPerMillion: 0,
      outputIdrPerMillion: 0,
      liveReady: false,
    };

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
              {isLoadingModels ? "..." : `${playgroundModels.length} MODEL`}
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
        {!isLoadingModels && (
          <PlaygroundSettings
            isOpen={settingsOpen}
            selectedModelId={selectedModelId}
            temperature={temperature}
            systemPrompt={systemPrompt}
            selectedKeyId={selectedKeyId}
            models={playgroundModels}
            apiKeys={apiKeys}
            activeModel={activeModel}
            currency={currency}
            onSelectModel={handleSelectModel}
            onTemperatureChange={setTemperature}
            onSystemPromptChange={setSystemPrompt}
            onSelectKey={setSelectedKeyId}
          />
        )}

        {/* 3. Main Split Workspace: Left RIWAYAT CHAT + Right Chat Canvas & Composer */}
        {isLoadingModels ? (
          <div className="rounded-xl border border-white/[0.1] bg-[#121510] p-10 flex flex-col items-center justify-center min-h-[540px]">
            <div className="w-10 h-10 border-4 border-[#C5F154]/20 border-t-[#C5F154] rounded-full animate-spin" />
            <p className="mt-4 text-sm text-[#8E9585]">Memuat daftar model...</p>
          </div>
        ) : (
          <PlaygroundWorkspace
            sessions={sessions}
            activeSessionId={activeSessionId}
            messages={messages}
            input={input}
            isStreaming={isStreaming}
            errorMsg={errorMsg}
            copiedId={copiedId}
            activeModel={activeModel}
            activeKey={activeKey}
            currency={currency}
            scrollEndRef={scrollEndRef}
            onLoadSession={handleLoadSession}
            onDeleteSession={handleDeleteSession}
            onInputChange={setInput}
            onSendPrompt={() => void sendPrompt()}
            onStopStreaming={handleStopStreaming}
            onSelectModel={handleSelectModel}
            onCopyText={copyText}
            onTextareaKeyDown={handleTextareaKeyDown}
            parseCodeBlocks={parseCodeBlocks}
          />
        )}
        
      </div>
    </UserShell>
  );
}
