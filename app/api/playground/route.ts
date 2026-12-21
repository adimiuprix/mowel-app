import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";

interface IncomingMessage {
  role: "user" | "assistant";
  content: string;
}

interface PlaygroundRequestBody {
  model?: string;
  messages?: IncomingMessage[];
  systemInstruction?: string;
  temperature?: number;
}

const LIVE_GEMINI_MODELS = new Set([
  "gemini-4-hydrogen",
  "gemini-3.5-flash-lite",
]);

function parseTemperature(value: unknown): number | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return undefined;
  }
  return Math.min(2, Math.max(0, Math.round(value * 100) / 100));
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as PlaygroundRequestBody;
    const requestedModel = body.model?.trim() || "gemini-4-hydrogen";
    const messages = Array.isArray(body.messages) ? body.messages : [];
    const systemInstruction = body.systemInstruction?.trim() || undefined;
    const temperature = parseTemperature(body.temperature);

    if (messages.length === 0) {
      return NextResponse.json(
        { error: "Pesan prompt tidak boleh kosong." },
        { status: 400 }
      );
    }

    if (!LIVE_GEMINI_MODELS.has(requestedModel)) {
      return NextResponse.json(
        {
          error: `Model "${requestedModel}" memerlukan kredensial upstream penyedia terkait. Pilih model Gemini aktif (gemini-4-hydrogen atau gemini-3.5-flash-lite) di panel Pengaturan Model untuk menjalankan prompt langsung.`,
        },
        { status: 400 }
      );
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        {
          error:
            "GEMINI_API_KEY belum tersedia di lingkungan server. Periksa panel Settings > Secrets untuk mengaktifkan eksekusi model.",
        },
        { status: 500 }
      );
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });

    const contents = messages
      .filter((m) => m.content && m.content.trim().length > 0)
      .map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      }));

    if (contents.length === 0) {
      return NextResponse.json(
        { error: "Konten pesan tidak valid." },
        { status: 400 }
      );
    }

    const startedAt = Date.now();
    let firstTokenAt: number | null = null;

    let streamResult;
    try {
      streamResult = await ai.models.generateContentStream({
        model: requestedModel,
        contents,
        config: {
          ...(systemInstruction ? { systemInstruction } : {}),
          ...(temperature !== undefined ? { temperature } : {}),
        },
      });
    } catch (configErr) {
      const msg = configErr instanceof Error ? configErr.message : "";
      if (
        temperature !== undefined &&
        requestedModel === "gemini-4-hydrogen" &&
        msg.toLowerCase().includes("temperature")
      ) {
        streamResult = await ai.models.generateContentStream({
          model: requestedModel,
          contents,
          config: {
            ...(systemInstruction ? { systemInstruction } : {}),
          },
        });
      } else {
        throw configErr;
      }
    }

    const encoder = new TextEncoder();

    const stream = new ReadableStream({
      async start(controller) {
        let promptTokens = 0;
        let outputTokens = 0;

        try {
          for await (const chunk of streamResult) {
            const text = chunk.text;
            if (text) {
              if (firstTokenAt === null) {
                firstTokenAt = Date.now();
              }
              controller.enqueue(
                encoder.encode(JSON.stringify({ type: "delta", text }) + "\n")
              );
            }
            if (chunk.usageMetadata) {
              promptTokens =
                chunk.usageMetadata.promptTokenCount ?? promptTokens;
              outputTokens =
                chunk.usageMetadata.candidatesTokenCount ?? outputTokens;
            }
          }

          const latencyMs = Date.now() - startedAt;
          const ttftMs = firstTokenAt ? firstTokenAt - startedAt : latencyMs;

          controller.enqueue(
            encoder.encode(
              JSON.stringify({
                type: "done",
                usage: {
                  tokensIn: promptTokens,
                  tokensOut: outputTokens,
                  latencyMs,
                  ttftMs,
                },
              }) + "\n"
            )
          );
          controller.close();
        } catch (err) {
          const message =
            err instanceof Error
              ? err.message
              : "Terjadi kesalahan saat streaming respons model.";
          controller.enqueue(
            encoder.encode(
              JSON.stringify({ type: "error", error: message }) + "\n"
            )
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "application/x-ndjson; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  } catch (err) {
    const rawMessage =
      err instanceof Error ? err.message : "Gagal memproses permintaan model.";
    const status =
      rawMessage.includes("403") || rawMessage.includes("PERMISSION_DENIED")
        ? 403
        : rawMessage.includes("429") || rawMessage.includes("RESOURCE_EXHAUSTED")
          ? 429
          : 500;
    return NextResponse.json({ error: rawMessage }, { status });
  }
}
