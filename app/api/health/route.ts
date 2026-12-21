import { NextResponse } from "next/server";
import pkg from "../../../package.json";
import prisma from "@/lib/prisma";

export async function GET() {
  let dbStatus = "unknown";
  let dbError = null;

  try {
    // Test database connection
    await prisma.$queryRaw`SELECT 1`;
    dbStatus = "connected";
  } catch (error) {
    dbStatus = "disconnected";
    dbError = error instanceof Error ? error.message : "Unknown error";
  }

  return NextResponse.json({
    ok: dbStatus === "connected",
    framework: "Next.js",
    nextVersion: pkg.dependencies.next,
    reactVersion: pkg.dependencies.react,
    nodeVersion: process.version,
    router: "App Router",
    bundler: "Turbopack",
    database: {
      status: dbStatus,
      error: dbError,
    },
    timestamp: new Date().toISOString(),
  });
}
