/**
 * Playground Session Detail API
 * GET    /api/playground/sessions/[id] - Load session and all its messages
 * PATCH  /api/playground/sessions/[id] - Update session metadata/settings
 * DELETE /api/playground/sessions/[id] - Delete session and its messages
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function clampTemperature(value: unknown, fallback: number): number {
  if (typeof value !== "number" || Number.isNaN(value)) return fallback;
  return Math.min(2, Math.max(0, value));
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const session = await prisma.playgroundSession.findFirst({
      where: {
        id,
        userId: authSession.user.id,
      },
      include: {
        messages: {
          orderBy: { createdAt: "asc" },
        },
      },
    });

    if (!session) {
      return NextResponse.json(
        { error: "Percakapan tidak ditemukan." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: {
        id: session.id,
        title: session.title,
        modelId: session.modelId,
        systemPrompt: session.systemPrompt,
        temperature: session.temperature,
        createdAt: session.createdAt.toISOString(),
        updatedAt: session.updatedAt.toISOString(),
        messages: session.messages.map((m) => ({
          id: m.id,
          role: m.role as "user" | "assistant",
          content: m.content,
          modelId: m.modelId,
          modelName: m.modelName,
          tokensIn: m.tokensIn ?? undefined,
          tokensOut: m.tokensOut ?? undefined,
          latencyMs: m.latencyMs ?? undefined,
          costIdr: m.costIdr ?? undefined,
          createdAt: m.createdAt.toISOString(),
          timestamp: m.createdAt.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        })),
      },
    });
  } catch (error) {
    console.error("[Playground Session GET] Error:", error);
    return NextResponse.json(
      { error: "Gagal memuat detail percakapan." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const existing = await prisma.playgroundSession.findFirst({
      where: {
        id,
        userId: authSession.user.id,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Percakapan tidak ditemukan." },
        { status: 404 }
      );
    }

    const body = (await request.json()) as {
      title?: string;
      modelId?: string;
      systemPrompt?: string;
      temperature?: number;
    };

    const updated = await prisma.playgroundSession.update({
      where: { id: existing.id },
      data: {
        title:
          typeof body.title === "string" && body.title.trim()
            ? body.title.trim().slice(0, 80)
            : existing.title,
        modelId:
          typeof body.modelId === "string" && body.modelId.trim()
            ? body.modelId.trim()
            : existing.modelId,
        systemPrompt:
          typeof body.systemPrompt === "string"
            ? body.systemPrompt
            : existing.systemPrompt,
        temperature:
          body.temperature !== undefined
            ? clampTemperature(body.temperature, existing.temperature)
            : existing.temperature,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: updated.id,
        title: updated.title,
        modelId: updated.modelId,
        systemPrompt: updated.systemPrompt,
        temperature: updated.temperature,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch (error) {
    console.error("[Playground Session PATCH] Error:", error);
    return NextResponse.json(
      { error: "Gagal memperbarui percakapan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    const existing = await prisma.playgroundSession.findFirst({
      where: {
        id,
        userId: authSession.user.id,
      },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Percakapan tidak ditemukan." },
        { status: 404 }
      );
    }

    await prisma.playgroundSession.delete({
      where: { id: existing.id },
    });

    return NextResponse.json({
      success: true,
      message: "Percakapan berhasil dihapus.",
    });
  } catch (error) {
    console.error("[Playground Session DELETE] Error:", error);
    return NextResponse.json(
      { error: "Gagal menghapus percakapan." },
      { status: 500 }
    );
  }
}
