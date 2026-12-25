/**
 * Models API: List available models
 * GET /api/v1/models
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
        provider: {
          isActive: true,
          isAvailable: true,
        },
      },
      select: {
        name: true,
        displayName: true,
        provider: {
          select: {
            id: true,
            name: true,
            displayName: true,
            slug: true,
            logoUrl: true,
          },
        },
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
        { provider: { name: 'asc' } },
        { name: 'asc' },
      ],
    });

    const data = models.map(({ provider, ...rest }) => ({
      ...rest,
      provider: provider.name,
      providerSlug: provider.slug,
      providerDisplayName: provider.displayName,
      providerLogoUrl: provider.logoUrl, // Add logoUrl to response
    }));

    return NextResponse.json({
      object: "list",
      data,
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
