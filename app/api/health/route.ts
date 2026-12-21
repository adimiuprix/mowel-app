import { NextResponse } from "next/server";
import pkg from "../../../../package.json";

export async function GET() {
  return NextResponse.json({
    ok: true,
    framework: "Next.js",
    nextVersion: pkg.dependencies.next,
    reactVersion: pkg.dependencies.react,
    nodeVersion: process.version,
    router: "App Router",
    bundler: "Turbopack",
    timestamp: new Date().toISOString(),
  });
}
