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

function clampTemperature(value: unknown, fallback = 0.7): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.min(2, Math.max(0, value));
}

function buildTitleFromPrompt(content: string): string {
  const cleaned = content.trim().replace(/\s+/g, " ");
  if (!cleaned) return "Percakapan Baru";
  return cleaned.length > 38 ? `${cleaned.slice(0, 38)}...` : cleaned;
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
        { error: `Model '${model}' belum dikonfigurasi untuk OpenRouter.` },
        { status: 400 }
      );
    }

    const validMessages = messages.filter(
      (msg): msg is { role: "user" | "assistant" | "system"; content: string } =>
        (msg.role === "user" ||
          msg.role === "assistant" ||
          msg.role === "system") &&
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

    // 6. Prepare messages for OpenRouter
    const openRouterMessages = validMessages.map((msg) => ({
      role: msg.role,
      content: msg.content,
    }));

    if (systemInstruction.trim()) {
      openRouterMessages.unshift({
        role: "system",
        content: systemInstruction.trim(),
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
                    error instanceof Error
                      ? error.message
                      : "Failed to stream response",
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
      console.error("[Playground] OpenRouter error:", error);
      return NextResponse.json(
        {
          error:
            error instanceof Error ? error.message : "Internal server error",
          sessionId: sessionRecord.id,
          userMessageId: savedUserMsg.id,
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("[Playground] Request error:", error);
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Internal server error",
      },
      { status: 500 }
    );
  }
}
