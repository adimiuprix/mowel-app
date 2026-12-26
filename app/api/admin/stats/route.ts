/**
 * Admin API: Dashboard Stats
 * GET /api/admin/stats
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getAdminDashboardStats, isUserAdmin, getTopUsers } from "@/lib/db/admin";

export async function GET(request: NextRequest) {
  try {
    // Get session
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Check admin
    const isAdmin = await isUserAdmin(session.user.email || "");
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    // Get stats
    const stats = await getAdminDashboardStats();

    // Check if topUsers requested
    const { searchParams } = new URL(request.url);
    const topUsersCount = searchParams.get("topUsers");
    
    let responseData: any = { success: true, data: stats };
    
    if (topUsersCount) {
      const topUsers = await getTopUsers(parseInt(topUsersCount));
      responseData.data.topUsers = topUsers;
    }

    return NextResponse.json(responseData);
  } catch (error) {
    console.error("[Admin API] Error fetching dashboard stats:", error);
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Failed to fetch stats",
      },
      { status: 500 }
    );
  }
}
