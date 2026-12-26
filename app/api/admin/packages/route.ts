import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAdminPackages, isUserAdmin, createPackage } from "@/lib/db/admin";

export async function GET(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.email || !(await isUserAdmin(session.user.email))) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const result = await getAdminPackages({ page, limit });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Error fetching admin packages:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.email || !(await isUserAdmin(session.user.email))) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { name, description, tokens, price, isActive } = body;

    if (!name || !tokens || !price) {
      return NextResponse.json(
        { success: false, error: "Missing required fields" },
        { status: 400 }
      );
    }

    const pkg = await createPackage({
      name,
      description,
      tokens: parseInt(tokens),
      price: parseFloat(price),
      isActive: isActive ?? true,
    });

    return NextResponse.json({ success: true, data: pkg });
  } catch (error) {
    console.error("Error creating package:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
