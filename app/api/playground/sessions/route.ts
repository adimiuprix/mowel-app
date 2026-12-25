/**
 * Playground Sessions API
 * GET  /api/playground/sessions - List current user's playground sessions
 * POST /api/playground/sessions - Create a new playground session
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function clampTemperature(value: unknown, fallback = 0.7): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.min(2, Math.max(0, value));
}

export async function GET(request: NextRequest) {
  try {
    const authSession = await auth.api.getSession({
      headers: request.headers,
    });

    if (!authSession?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    const sessions = await prisma.playgroundSession.findMany({
      where: { userId: authSession.user.id },
      orderBy: { updatedAt: "desc" },
      include: {
        _count: {
          select: { messages: true },
        },
      },
    });

    return NextResponse.json({
      success: true,
      data: sessions.map((s) => ({
        id: s.id,
        title: s.title,
        modelId: s.modelId,
        systemPrompt: s.systemPrompt,
        temperature: s.temperature,
        messageCount: s._count.messages,
        createdAt: s.createdAt.toISOString(),
        updatedAt: s.updatedAt.toISOString(),
      })),
    });
  } catch (error) {
    console.error("[Playground Sessions GET] Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat riwayat percakapan." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const authSession = await auth.api.getSession({
      headers: request.headers,
    });

    if (!authSession?.user?.id) {
      return NextResponse.json(
        { error: "Unauthorized. Silakan masuk terlebih dahulu." },
        { status: 401 }
      );
    }

    let body: {
      title?: string;
      modelId?: string;
      systemPrompt?: string;
      temperature?: number;
    } = {};

    try {
      body = await request.json();
    } catch {
      // Allow empty POST body to create a default new session
    }

    const title =
      typeof body.title === "string" && body.title.trim()
        ? body.title.trim().slice(0, 80)
        : "Percakapan Baru";

    const modelId =
      typeof body.modelId === "string" && body.modelId.trim()
        ? body.modelId.trim()
        : "";

    const systemPrompt =
      typeof body.systemPrompt === "string" ? body.systemPrompt : "";

    const temperature = clampTemperature(body.temperature, 0.7);

    const created = await prisma.playgroundSession.create({
      data: {
        userId: authSession.user.id,
        title,
        modelId,
        systemPrompt,
        temperature,
      },
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          id: created.id,
          title: created.title,
          modelId: created.modelId,
          systemPrompt: created.systemPrompt,
          temperature: created.temperature,
          messageCount: 0,
          createdAt: created.createdAt.toISOString(),
          updatedAt: created.updatedAt.toISOString(),
          messages: [],
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Playground Sessions POST] Error:", error);
    return NextResponse.json(
      { error: "Gagal membuat percakapan baru." },
      { status: 500 }
    );
  }
}
