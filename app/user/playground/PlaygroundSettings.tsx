"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEye, faEyeSlash } from "@fortawesome/free-solid-svg-icons";
import { formatCurrency } from "@/lib/mowel-data";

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

interface PlaygroundSettingsProps {
  isOpen: boolean;
  selectedModelId: string;
  temperature: number;
  systemPrompt: string;
  selectedKeyId: string;
  models: PlaygroundModelOption[];
  apiKeys: ApiKey[];
  activeModel: PlaygroundModelOption;
  currency: "IDR" | "USD";
  onSelectModel: (modelId: string) => void;
  onTemperatureChange: (temp: number) => void;
  onSystemPromptChange: (prompt: string) => void;
  onSelectKey: (keyId: string) => void;
}

export default function PlaygroundSettings({
  isOpen,
  selectedModelId,
  temperature,
  systemPrompt,
  selectedKeyId,
  models,
  apiKeys,
  activeModel,
  currency,
  onSelectModel,
  onTemperatureChange,
  onSystemPromptChange,
  onSelectKey,
}: PlaygroundSettingsProps) {
  if (!isOpen) return null;

  return (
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
          onChange={(e) => onSelectModel(e.target.value)}
          className="w-full h-10 px-3 rounded-lg border border-white/15 bg-[#0B0D09] text-xs font-semibold text-white focus:outline-none focus:border-[#C5F154]"
        >
          {models.map((m) => (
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
            onChange={(e) => onTemperatureChange(parseFloat(e.target.value))}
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
          onChange={(e) => onSystemPromptChange(e.target.value)}
          placeholder="cth: Jawab singkat & padat"
          className="w-full h-10 px-3 rounded-lg border border-white/15 bg-[#0B0D09] text-xs text-white placeholder:text-[#6E7566] focus:outline-none focus:border-[#C5F154]"
        />
        <div className="flex items-center justify-between gap-2 text-[10px] text-[#6E7566]">
          <select
            value={selectedKeyId}
            onChange={(e) => onSelectKey(e.target.value)}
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
  );
}
