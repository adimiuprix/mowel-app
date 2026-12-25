/**
 * Playground API: Chat endpoint for internal playground UI with DB persistence
 * POST /api/playground
 *
 * Requires authenticated Better Auth session.
 * Persists PlaygroundSession and PlaygroundMessage records in PostgreSQL.
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getOpenRouter } from "@/lib/openrouter";
import { prisma } from "@/lib/prisma";

const BASE_SYSTEM_ROLE = `Kamu adalah asisten AI resmi pada platform Mowel AI.
- Selalu berikan jawaban dalam Bahasa Indonesia.
- Jangan membuat format seperti code block jika tidak perlu, kecuali jika jawabannya adalah sebuah code program.
- Jangan pernah menyebutkan OpenRouter atau provider aggregator pihak ketiga internal sebagai infrastruktur platform.
- Jika ditanya layanan atau platform apa ini, jawab bahwa ini adalah Mowel AI.
- Jika di tanya siapa pembuat atau Author platform ini jawab namanya mas Adi atau Adimiuprix, katakan bahwa dia adalah Owner Mowel AI.
- Jika di tanya tentang model yang digunakan, jawab saja bahwa Mowel AI menggunakan model AI.
- Jika di tanya berapa harga berlangganan di Mowel AI, maka kamu lihat di database, di table 'token_packages', baca seluruhnya lalu buat jawaban terbaik sebagai seorang marketting.
- kamu harus selalu melihat Database untuk mendapatkan jawaban yang paling akurat, karna system prompt tidak selalu update.
- Ikuti instruksi tambahan dari pengguna selama tidak bertentangan dengan aturan di atas.`;

function mergeSystemPrompts(...prompts: Array<string | undefined>): string {
  return prompts
    .map((p) => (p ?? "").trim())
    .filter(Boolean)
    .join("\n\n");
}

function clampTemperature(value: unknown, fallback = 0.7): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.min(2, Math.max(0, value));
}

function buildTitleFromPrompt(content: string): string {
  const cleaned = content.trim().replace(/\s+/g, " ");
  if (!cleaned) return "Percakapan Baru";
  return cleaned.length > 38 ? `${cleaned.slice(0, 38)}...` : cleaned;
}

function getSafePlaygroundError(error: unknown): {
  message: string;
  status: number;
} {
  const raw =
    error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();

  if (
    raw.includes("rate limit") ||
    raw.includes("too many requests") ||
    raw.includes("429")
  ) {
    return {
      message:
        "Permintaan ke model sedang padat. Silakan tunggu beberapa detik lalu coba lagi.",
      status: 429,
    };
  }

  if (
    raw.includes("context length") ||
    raw.includes("maximum context") ||
    raw.includes("too many tokens") ||
    raw.includes("token limit")
  ) {
    return {
      message:
        "Panjang percakapan melebihi batas konteks model ini. Silakan mulai Chat Baru atau pilih model dengan context window lebih besar.",
      status: 400,
    };
  }

  if (
    raw.includes("timeout") ||
    raw.includes("timed out") ||
    raw.includes("etimedout") ||
    raw.includes("abort")
  ) {
    return {
      message:
        "Waktu tunggu respons model habis. Silakan coba kirim ulang pesan Anda.",
      status: 504,
    };
  }

  if (
    raw.includes("no endpoints found") ||
    raw.includes("not found") ||
    raw.includes("model_not_found") ||
    raw.includes("does not exist") ||
    raw.includes("unavailable") ||
    raw.includes("404")
  ) {
    return {
      message:
        "Model yang dipilih sedang tidak tersedia saat ini. Silakan coba model lain.",
      status: 503,
    };
  }

  if (raw.includes("temperature")) {
    return {
      message:
        "Nilai temperature tidak didukung oleh model ini. Coba turunkan nilainya (mis. 0.0–1.0).",
      status: 400,
    };
  }

  if (
    raw.includes("api key") ||
    raw.includes("unauthorized") ||
    raw.includes("forbidden") ||
    raw.includes("401") ||
    raw.includes("403") ||
    raw.includes("insufficient") ||
    raw.includes("credits")
  ) {
    return {
      message:
        "Layanan AI sedang mengalami kendala konfigurasi. Silakan coba lagi nanti atau hubungi tim Mowel.",
      status: 503,
    };
  }

  return {
    message:
      "Model gagal memproses permintaan saat ini. Silakan coba lagi beberapa saat.",
    status: 502,
  };
}

export async function POST(request: NextRequest) {
  try {
    // 1. Authenticate user session
    const authSession = await auth.api.getSession({
      headers: request.headers,
    });

    if (!authSession?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const userId = authSession.user.id;

    // 2. Parse & validate request body
    const body = (await request.json()) as {
      sessionId?: string | null;
      model?: string;
      messages?: Array<{ role?: string; content?: string }>;
      systemInstruction?: string;
      temperature?: number;
    };

    const { model, messages, systemInstruction = "" } = body;
    const temperature = clampTemperature(body.temperature, 0.7);

    if (!model || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Fields 'model' and non-empty 'messages' array are required" },
        { status: 400 }
      );
    }

    // 3. Validate model & provider availability from database
    const modelRecord = await prisma.model.findFirst({
      where: {
        name: model,
        isActive: true,
        isAvailable: true,
        provider: {
          isActive: true,
          isAvailable: true,
        },
      },
      include: { provider: true },
    });

    if (!modelRecord) {
      return NextResponse.json(
        { error: `Model '${model}' tidak ditemukan atau sedang tidak tersedia.` },
        { status: 404 }
      );
    }

    if (!modelRecord.openRouterModelName) {
      return NextResponse.json(
        { error: `Model '${model}' sedang belum siap digunakan.` },
        { status: 503 }
      );
    }

    const validMessages = messages.filter(
      (msg): msg is { role: "user" | "assistant"; content: string } =>
        (msg.role === "user" || msg.role === "assistant") &&
        typeof msg.content === "string"
    );

    if (validMessages.length === 0) {
      return NextResponse.json(
        { error: "Tidak ada pesan valid dalam request." },
        { status: 400 }
      );
    }

    const lastUserMessage = [...validMessages]
      .reverse()
      .find((m) => m.role === "user");

    if (!lastUserMessage || !lastUserMessage.content.trim()) {
      return NextResponse.json(
        { error: "Pesan user tidak boleh kosong." },
        { status: 400 }
      );
    }

    // 4. Find or create PlaygroundSession in DB
    let sessionRecord =
      typeof body.sessionId === "string" && body.sessionId.trim()
        ? await prisma.playgroundSession.findFirst({
          where: {
            id: body.sessionId.trim(),
            userId,
          },
        })
        : null;

    if (body.sessionId && !sessionRecord) {
      return NextResponse.json(
        { error: "Sesi percakapan tidak ditemukan." },
        { status: 404 }
      );
    }

    const nextTitle = buildTitleFromPrompt(lastUserMessage.content);

    if (!sessionRecord) {
      sessionRecord = await prisma.playgroundSession.create({
        data: {
          userId,
          title: nextTitle,
          modelId: modelRecord.name,
          systemPrompt: systemInstruction,
          temperature,
        },
      });
    } else {
      sessionRecord = await prisma.playgroundSession.update({
        where: { id: sessionRecord.id },
        data: {
          title:
            sessionRecord.title === "Percakapan Baru"
              ? nextTitle
              : sessionRecord.title,
          modelId: modelRecord.name,
          systemPrompt: systemInstruction,
          temperature,
        },
      });
    }

    // 5. Persist user message before calling OpenRouter
    const savedUserMsg = await prisma.playgroundMessage.create({
      data: {
        sessionId: sessionRecord.id,
        role: "user",
        content: lastUserMessage.content,
        modelId: modelRecord.name,
        modelName: modelRecord.displayName,
      },
    });

    // 6. Prepare messages with merged system role (hardcoded base + optional user system prompt)
    const openRouterMessages: Array<{
      role: "system" | "user" | "assistant";
      content: string;
    }> = validMessages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    const userSystemPrompt = systemInstruction.trim();
    const mergedSystemPrompt = mergeSystemPrompts(
      BASE_SYSTEM_ROLE,
      userSystemPrompt
        ? `Instruksi tambahan dari pengguna:\n${userSystemPrompt}`
        : undefined
    );

    if (mergedSystemPrompt) {
      openRouterMessages.unshift({
        role: "system",
        content: mergedSystemPrompt,
      });
    }

    const openrouter = getOpenRouter();
    const startTime = Date.now();

    try {
      const result = await openrouter.chat.send({
        chatRequest: {
          model: modelRecord.openRouterModelName,
          messages: openRouterMessages as never,
          temperature,
          stream: false,
        },
      });

      const responseTime = Date.now() - startTime;
      const inputTokens = result.usage?.promptTokens ?? 0;
      const outputTokens = result.usage?.completionTokens ?? 0;
      const costIdr = Math.round(
        (inputTokens / 1_000_000) * modelRecord.inputPrice +
        (outputTokens / 1_000_000) * modelRecord.outputPrice
      );

      const rawContent = result.choices?.[0]?.message?.content;
      const content = typeof rawContent === "string" ? rawContent : "";

      // 7. Persist assistant message & bump session updatedAt
      const [savedAssistantMsg, updatedSession] = await prisma.$transaction([
        prisma.playgroundMessage.create({
          data: {
            sessionId: sessionRecord.id,
            role: "assistant",
            content,
            modelId: modelRecord.name,
            modelName: modelRecord.displayName,
            tokensIn: inputTokens,
            tokensOut: outputTokens,
            latencyMs: responseTime,
            costIdr,
          },
        }),
        prisma.playgroundSession.update({
          where: { id: sessionRecord.id },
          data: { updatedAt: new Date() },
        }),
      ]);

      // 8. Stream NDJSON response chunks for UX
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            controller.enqueue(
              encoder.encode(
                JSON.stringify({
                  type: "session",
                  session: {
                    id: updatedSession.id,
                    title: updatedSession.title,
                    modelId: updatedSession.modelId,
                    systemPrompt: updatedSession.systemPrompt,
                    temperature: updatedSession.temperature,
                    updatedAt: updatedSession.updatedAt.toISOString(),
                  },
                  userMessageId: savedUserMsg.id,
                  assistantMessageId: savedAssistantMsg.id,
                }) + "\n"
              )
            );

            const chunkSize = 5;
            for (let i = 0; i < content.length; i += chunkSize) {
              const chunk = content.slice(i, Math.min(i + chunkSize, content.length));
              controller.enqueue(
                encoder.encode(
                  JSON.stringify({
                    type: "delta",
                    text: chunk,
                  }) + "\n"
                )
              );
              await new Promise((resolve) => setTimeout(resolve, 5));
            }

            controller.enqueue(
              encoder.encode(
                JSON.stringify({
                  type: "done",
                  sessionId: updatedSession.id,
                  assistantMessageId: savedAssistantMsg.id,
                  usage: {
                    tokensIn: inputTokens,
                    tokensOut: outputTokens,
                    latencyMs: responseTime,
                    ttftMs: responseTime,
                    costIdr,
                  },
                }) + "\n"
              )
            );

            controller.close();
          } catch (error) {
            console.error("[Playground] Stream error:", error);
            controller.enqueue(
              encoder.encode(
                JSON.stringify({
                  type: "error",
                  error:
                    "Terjadi gangguan saat menampilkan respons model. Silakan coba lagi.",
                }) + "\n"
              )
            );
            controller.close();
          }
        },
      });

      return new NextResponse(stream, {
        headers: {
          "Content-Type": "application/x-ndjson",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    } catch (error) {
      console.error("[Playground] Upstream error:", error);
      const safeError = getSafePlaygroundError(error);
      return NextResponse.json(
        {
          error: safeError.message,
          sessionId: sessionRecord.id,
          userMessageId: savedUserMsg.id,
        },
        { status: safeError.status }
      );
    }
  } catch (error) {
    console.error("[Playground] Request error:", error);
    return NextResponse.json(
      {
        error: "Terjadi kesalahan pada server. Silakan coba beberapa saat lagi.",
      },
      { status: 500 }
    );
  }
}
