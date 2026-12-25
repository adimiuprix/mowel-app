/**
 * Playground API: Simplified chat endpoint for internal playground UI
 * POST /api/playground
 * 
 * Note: This is for internal playground use only, not for external API access
 */

import { NextRequest, NextResponse } from "next/server";
import { getOpenRouter } from "@/lib/openrouter";
import { prisma } from "@/lib/prisma";
import { getModelByName } from "@/lib/db/model";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { model, messages, systemInstruction, temperature = 0.7 } = body;

    if (!model || !Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "Fields 'model' and non-empty 'messages' array are required" },
        { status: 400 }
      );
    }

    // Get model info from database
    const modelRecord = await getModelByName(model);
    if (!modelRecord) {
      return NextResponse.json(
        { error: `Model '${model}' not found or unavailable` },
        { status: 404 }
      );
    }

    if (!modelRecord.openRouterModelName) {
      return NextResponse.json(
        { error: `Model '${model}' is not configured for OpenRouter` },
        { status: 400 }
      );
    }

    // Prepare messages for OpenRouter
    const openRouterMessages = messages.map((msg: any) => ({
      role: msg.role,
      content: msg.content,
    }));

    // Add system instruction if provided
    if (systemInstruction) {
      openRouterMessages.unshift({
        role: "system",
        content: systemInstruction,
      });
    }

    const openrouter = getOpenRouter();
    const startTime = Date.now();

    try {
      console.log("[Playground] Calling OpenRouter for model:", modelRecord.openRouterModelName);
      console.log("[Playground] Temperature:", temperature);

      // Call OpenRouter API (non-streaming for stability)
      const result = await openrouter.chat.send({
        chatRequest: {
          model: modelRecord.openRouterModelName!,
          messages: openRouterMessages as any,
          temperature, // Use the temperature from request
          stream: false, // Use non-streaming for now
        },
      });

      const responseTime = Date.now() - startTime;
      const inputTokens = result.usage?.promptTokens ?? 0;
      const outputTokens = result.usage?.completionTokens ?? 0;

      // Get the response content
      const content = result.choices?.[0]?.message?.content || "";

      console.log("[Playground] Response received. Content length:", content.length);
      console.log("[Playground] Usage - Input:", inputTokens, "Output:", outputTokens);

      // Stream response as chunks for better UX
      const encoder = new TextEncoder();
      const stream = new ReadableStream({
        async start(controller) {
          try {
            // Send content in small chunks to simulate streaming
            const chunkSize = 5; // Characters per chunk
            let sentChars = 0;

            for (let i = 0; i < content.length; i += chunkSize) {
              const chunk = content.slice(i, Math.min(i + chunkSize, content.length));
              sentChars += chunk.length;

              controller.enqueue(
                encoder.encode(
                  JSON.stringify({
                    type: "delta",
                    text: chunk,
                  }) + "\n"
                )
              );

              // Small delay to simulate streaming (5ms per chunk)
              await new Promise((resolve) => setTimeout(resolve, 5));
            }

            console.log("[Playground] Sent", sentChars, "characters in chunks");

            // Send completion event
            controller.enqueue(
              encoder.encode(
                JSON.stringify({
                  type: "done",
                  usage: {
                    tokensIn: inputTokens,
                    tokensOut: outputTokens,
                    latencyMs: responseTime,
                    ttftMs: responseTime,
                  },
                }) + "\n"
              )
            );

            controller.close();
          } catch (error: any) {
            console.error("[Playground] Stream error:", error);
            controller.enqueue(
              encoder.encode(
                JSON.stringify({
                  type: "error",
                  error: error.message || "Failed to stream response",
                }) + "\n"
              )
            );
            controller.close();
          }
        },
      });

      return new NextResponse(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-cache",
          Connection: "keep-alive",
        },
      });
    } catch (error: any) {
      console.error("[Playground] API error:", error);
      return NextResponse.json(
        {
          error: error.message || "Internal server error",
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("[Playground] Request error:", error);
    return NextResponse.json(
      {
        error: error.message || "Internal server error",
      },
      { status: 500 }
    );
  }
}
