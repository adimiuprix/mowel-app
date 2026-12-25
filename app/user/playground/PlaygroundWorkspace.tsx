"use client";

import React, { RefObject } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCheck,
  faClockRotateLeft,
  faComments,
  faCopy,
  faPaperPlane,
  faRobot,
  faSquare,
  faTerminal,
  faTrash,
  faTriangleExclamation,
  faUser,
} from "@fortawesome/free-solid-svg-icons";
import { formatCurrency } from "@/lib/mowel-data";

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

interface ApiKey {
  id: string;
  name: string;
  prefix: string;
}

interface PlaygroundWorkspaceProps {
  sessions: ChatSessionRecord[];
  activeSessionId: string;
  messages: ChatMessage[];
  input: string;
  isStreaming: boolean;
  errorMsg: string | null;
  copiedId: string | null;
  activeModel: PlaygroundModelOption;
  activeKey: ApiKey;
  currency: "IDR" | "USD";
  scrollEndRef: React.RefObject<HTMLDivElement | null>;
  onLoadSession: (session: ChatSessionRecord) => void;
  onDeleteSession: (sessionId: string) => void;
  onInputChange: (value: string) => void;
  onSendPrompt: () => void;
  onStopStreaming: () => void;
  onSelectModel: (modelId: string) => void;
  onCopyText: (key: string, text: string) => void;
  onTextareaKeyDown: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  parseCodeBlocks: (
    text: string
  ) => Array<{ type: "text" | "code"; lang?: string; content: string }>;
}

export default function PlaygroundWorkspace({
  sessions,
  activeSessionId,
  messages,
  input,
  isStreaming,
  errorMsg,
  copiedId,
  activeModel,
  activeKey,
  currency,
  scrollEndRef,
  onLoadSession,
  onDeleteSession,
  onInputChange,
  onSendPrompt,
  onStopStreaming,
  onSelectModel,
  onCopyText,
  onTextareaKeyDown,
  parseCodeBlocks,
}: PlaygroundWorkspaceProps) {
  return (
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
                    onClick={() => onLoadSession(s)}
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
                    onClick={() => onDeleteSession(s.id)}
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
                                    onCopyText(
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
                            In {(msg.tokensIn ?? 0).toLocaleString("id-ID")} ·
                            Out {(msg.tokensOut ?? 0).toLocaleString("id-ID")}
                          </span>
                          {msg.latencyMs !== undefined && (
                            <span>{(msg.latencyMs / 1000).toFixed(2)}s</span>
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
                          onClick={() => onCopyText(`msg-${msg.id}`, msg.content)}
                          className="inline-flex items-center gap-1 text-[#8E9585] hover:text-white cursor-pointer"
                        >
                          <FontAwesomeIcon
                            icon={
                              copiedId === `msg-${msg.id}` ? faCheck : faCopy
                            }
                            className="w-2.5 h-2.5"
                          />
                          <span>
                            {copiedId === `msg-${msg.id}` ? "Disalin" : "Salin"}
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
                  onClick={() => onSelectModel("gemini-4-hydrogen")}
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
              onChange={(e) => onInputChange(e.target.value)}
              onKeyDown={onTextareaKeyDown}
              rows={1}
              placeholder="Tulis pesan... (Enter = kirim, Shift+Enter = baris baru)"
              aria-label="Tulis pesan untuk AI"
              className="flex-1 min-h-[42px] max-h-[120px] px-3.5 py-2.5 rounded-lg border border-white/15 bg-[#121510] text-xs sm:text-sm text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154] resize-none"
            />

            {isStreaming ? (
              <button
                type="button"
                onClick={onStopStreaming}
                className="px-5 rounded-lg border border-[#FB9274]/40 bg-[#231512] text-xs font-bold uppercase tracking-wider text-[#FB9274] inline-flex items-center gap-2 hover:bg-[#2d1b17] shrink-0 cursor-pointer"
              >
                <FontAwesomeIcon icon={faSquare} className="w-3 h-3" />
                <span>Stop</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!input.trim()}
                onClick={onSendPrompt}
                className="px-5 rounded-lg bg-[#C5F154] text-[#0B0D09] text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2 hover:bg-[#d3f774] disabled:opacity-45 transition-colors shrink-0 cursor-pointer"
              >
                <FontAwesomeIcon icon={faPaperPlane} className="w-3 h-3" />
                <span>Kirim</span>
              </button>
            )}
          </div>

          <p className="text-center text-[10px] text-[#6E7566]">
            Memakai API Key Anda sendiri ({activeKey.prefix}). Token terpakai
            tercatat di Aktivitas.
          </p>
        </div>
      </section>
    </div>
  );
}
