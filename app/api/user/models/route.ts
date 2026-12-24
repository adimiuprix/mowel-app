import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import type { Prisma } from "@prisma/client";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status") || "all";
    const search = searchParams.get("search") || "";

    const where: Prisma.ModelWhereInput = {};
    const conditions: Prisma.ModelWhereInput[] = [];

    if (status === "available") {
      conditions.push({
        isActive: true,
        isAvailable: true,
      });
    } else if (status === "unavailable") {
      conditions.push({
        OR: [{ isActive: false }, { isAvailable: false }],
      });
    }

    if (search.trim()) {
      const searchTerm = search.trim();
      conditions.push({
        OR: [
          { name: { contains: searchTerm, mode: "insensitive" } },
          { displayName: { contains: searchTerm, mode: "insensitive" } },
          {
            provider: {
              name: { contains: searchTerm, mode: "insensitive" },
            },
          },
          {
            provider: {
              displayName: { contains: searchTerm, mode: "insensitive" },
            },
          },
          { category: { hasSome: [searchTerm] } },
        ],
      });
    }

    if (conditions.length > 0) {
      where.AND = conditions;
    }

    const models = await prisma.model.findMany({
      where,
      include: {
        provider: {
          select: {
            id: true,
            name: true,
            displayName: true,
            slug: true,
            logoUrl: true,
            website: true,
          },
        },
      },
      orderBy: [
        { provider: { name: "asc" } },
        { name: "asc" },
      ],
    });

    const transformedModels = models.map((model) => ({
      id: model.name,
      name: model.displayName,
      provider: model.provider.displayName,
      providerSlug: model.provider.slug,
      providerLogo: model.provider.logoUrl,
      providerWebsite: model.provider.website,
      category: model.category,
      contextWindow: (model.contextWindow ?? 0).toString(),
      maxOutput: (model.maxOutput ?? 0).toString(),
      inputs: model.category,
      inputIdrPerMillion: model.inputPrice ?? 0,
      outputIdrPerMillion: model.outputPrice ?? 0,
      supportsVision: model.supportsVision ?? false,
      supportsFunction: model.supportsFunction ?? false,
      supportsStreaming: model.supportsStreaming ?? false,
      isActive: model.isActive,
      isAvailable: model.isAvailable,
      status: model.isActive && model.isAvailable ? "available" : "unavailable",
      statusNote: !model.isActive
        ? "Model dinonaktifkan"
        : !model.isAvailable
          ? "Sedang maintenance"
          : undefined,
    }));

    return NextResponse.json({
      success: true,
      data: transformedModels,
      count: transformedModels.length,
    });
  } catch (error) {
    console.error("Error fetching models:", error);
    return NextResponse.json(
      {
        success: false,
        error: "Failed to fetch models",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
