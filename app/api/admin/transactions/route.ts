import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAdminTransactions, isUserAdmin } from "@/lib/db/admin";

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
    const status = searchParams.get("status") || undefined;

    const result = await getAdminTransactions({ page, limit, status });

    return NextResponse.json({ success: true, data: result });
  } catch (error) {
    console.error("Error fetching admin transactions:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
