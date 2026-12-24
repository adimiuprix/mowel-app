/**
 * Models API: List available models
 * GET /api/models
 * 
 * Public endpoint to list all active and available models
 */
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const models = await prisma.model.findMany({
      where: {
        isActive: true,
        isAvailable: true,
      },
      select: {
        name: true,
        displayName: true,
        provider: true,
        category: true,
        description: true,
        inputPrice: true,
        outputPrice: true,
        contextWindow: true,
        maxOutput: true,
        supportsVision: true,
        supportsFunction: true,
        supportsStreaming: true,
      },
      orderBy: [
        { provider: 'asc' },
        { name: 'asc' },
      ],
    });

    return NextResponse.json({
      object: "list",
      data: models,
    });
  } catch (error) {
    console.error("Error fetching models:", error);
    return NextResponse.json(
      {
        error: {
          message: "Failed to fetch models",
          type: "internal_error",
        },
      },
      { status: 500 }
    );
  }
}
