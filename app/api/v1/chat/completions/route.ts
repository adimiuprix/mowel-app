/**
 * AI Gateway Route: Chat Completions (OpenAI-compatible)
 * POST /api/v1/chat/completions
 *
 * Authorization: Bearer mowel_live_xxx
 */

import { NextRequest, NextResponse } from "next/server";
import { getOpenRouter } from "@/lib/openrouter";
import { prisma } from "@/lib/prisma";
import { validateApiKey, updateApiKeyQuotaUsage } from "@/lib/db/api-key";
import {
  deductTokensMultiPackage,
  getUserTotalActiveTokens,
} from "@/lib/db/token-package";
import { calculateCost, getModelByName } from "@/lib/db/model";
import { createUsageLog } from "@/lib/db/usage-log";

function extractBearerToken(request: NextRequest): string | null {
  const authHeader = request.headers.get("authorization");
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token || null;
}

export async function POST(request: NextRequest) {
  const startedAt = Date.now();
  const ipAddress =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    undefined;
  const userAgent = request.headers.get("user-agent") || undefined;

  // 1. Extract & validate user API key
  const rawKey = extractBearerToken(request);
  if (!rawKey) {
    return NextResponse.json(
      {
        error: {
          message: "Missing Authorization header. Use: Bearer mowel_live_xxx",
          type: "authentication_error",
        },
      },
      { status: 401 }
    );
  }

  const validation = await validateApiKey(rawKey);
  if (!validation.valid || !validation.apiKey) {
    return NextResponse.json(
      {
        error: {
          message: validation.error || "Invalid API key",
          type: "authentication_error",
        },
      },
      { status: 401 }
    );
  }

  const apiKey = validation.apiKey;
  const userId = apiKey.userId;

  // 2. Parse & validate request body
  let body: {
    model?: string;
    messages?: unknown[];
    temperature?: number;
    max_tokens?: number;
    maxTokens?: number;
    top_p?: number;
    topP?: number;
    stream?: boolean;
  };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          message: "Invalid JSON request body",
          type: "invalid_request_error",
        },
      },
      { status: 400 }
    );
  }

  if (!body.model || !Array.isArray(body.messages) || body.messages.length === 0) {
    return NextResponse.json(
      {
        error: {
          message: "Fields 'model' and non-empty 'messages' array are required",
          type: "invalid_request_error",
        },
      },
      { status: 400 }
    );
  }

  if (body.stream) {
    return NextResponse.json(
      {
        error: {
          message: "Streaming is not supported yet on this endpoint",
          type: "invalid_request_error",
        },
      },
      { status: 400 }
    );
  }

  // 3. Check user token quota before calling OpenRouter
  const now = new Date();
  let availableTokens = 0;

  if (apiKey.packageId) {
    const assignedPkg = await prisma.userTokenPackage.findFirst({
      where: {
        id: apiKey.packageId,
        userId,
        status: "active",
        OR: [{ expiresAt: null }, { expiresAt: { gt: now } }],
      },
    });
    availableTokens = assignedPkg?.tokensRemaining ?? 0;
  } else {
    availableTokens = await getUserTotalActiveTokens(userId);
  }

  if (availableTokens <= 0) {
    return NextResponse.json(
      {
        error: {
          message: "Insufficient token quota. Please purchase a token package.",
          type: "insufficient_quota",
        },
      },
      { status: 402 }
    );
  }

  // 3. Validate model exists in our database (single source of truth)
  const dbModel = await prisma.model.findFirst({
    where: {
      name: body.model,
      isActive: true,
      isAvailable: true,
    },
  });

  if (!dbModel) {
    return NextResponse.json(
      {
        error: {
          message: `Model '${body.model}' is not available. Check /api/v1/models for available models.`,
          type: "invalid_request_error",
          code: "model_not_found",
        },
      },
      { status: 400 }
    );
  }

  if (!dbModel.openRouterModelName) {
    return NextResponse.json(
      {
        error: {
          message: `Model '${body.model}' is not configured for OpenRouter integration.`,
          type: "configuration_error",
          code: "model_not_configured",
        },
      },
      { status: 500 }
    );
  }

  // 4. Forward request to OpenRouter using our mapped model name
  try {
    const openrouter = getOpenRouter();
    const result = await openrouter.chat.send({
      chatRequest: {
        model: dbModel.openRouterModelName,
        messages: body.messages as never,
        temperature: body.temperature,
        maxTokens: body.max_tokens ?? body.maxTokens,
        topP: body.top_p ?? body.topP,
        stream: false,
      },
    });

    const responseTime = Date.now() - startedAt;
    const inputTokens = result.usage?.promptTokens ?? 0;
    const outputTokens = result.usage?.completionTokens ?? 0;
    const totalTokens = result.usage?.totalTokens ?? inputTokens + outputTokens;

    // 5. Deduct token quota from package & update API key usage
    if (totalTokens > 0) {
      const updates: Promise<unknown>[] = [
        updateApiKeyQuotaUsage(apiKey.id, totalTokens),
      ];

      if (apiKey.packageId) {
        updates.push(
          (async () => {
            const pkg = await prisma.userTokenPackage.findUnique({
              where: { id: apiKey.packageId! },
            });
            if (!pkg) return;

            const toDeduct = Math.min(totalTokens, pkg.tokensRemaining);
            const newRemaining = Math.max(0, pkg.tokensRemaining - toDeduct);
            const newUsed = pkg.tokensUsed + toDeduct;

            await prisma.userTokenPackage.update({
              where: { id: pkg.id },
              data: {
                tokensUsed: newUsed,
                tokensRemaining: newRemaining,
                status: newRemaining === 0 ? "depleted" : pkg.status,
                activatedAt: pkg.activatedAt ?? new Date(),
              },
            });
          })()
        );
      } else {
        updates.push(deductTokensMultiPackage(userId, totalTokens));
      }

      await Promise.all(updates).catch((err) => {
        console.error("[Gateway] Failed to deduct quota:", err);
      });
    }

    // 6. Record UsageLog if model exists in local DB
    if (dbModel) {
      const cost = calculateCost(dbModel, inputTokens, outputTokens);
      await createUsageLog({
        userId,
        apiKeyId: apiKey.id,
        modelId: dbModel.id,
        endpoint: "/api/v1/chat/completions",
        method: "POST",
        inputTokens,
        outputTokens,
        inputCostIdr: cost.inputCostIdr,
        outputCostIdr: cost.outputCostIdr,
        statusCode: 200,
        responseTime,
        ipAddress,
        userAgent,
      }).catch((err) => {
        console.error("[Gateway] Failed to create usage log:", err);
      });
    }

    // 7. Return OpenRouter response to user
    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    const responseTime = Date.now() - startedAt;
    const message =
      error instanceof Error ? error.message : "Upstream OpenRouter request failed";

    console.error("[Gateway] OpenRouter error:", error);

    if (dbModel) {
      await createUsageLog({
        userId,
        apiKeyId: apiKey.id,
        modelId: dbModel.id,
        endpoint: "/api/v1/chat/completions",
        method: "POST",
        inputTokens: 0,
        outputTokens: 0,
        inputCostIdr: 0,
        outputCostIdr: 0,
        statusCode: 502,
        responseTime,
        ipAddress,
        userAgent,
        error: message,
      }).catch(() => {});
    }

    return NextResponse.json(
      {
        error: {
          message,
          type: "api_error",
        },
      },
      { status: 502 }
    );
  }
}
