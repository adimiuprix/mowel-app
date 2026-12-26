import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

/**
 * Optimistic route protection for /user/* and /admin/*.
 * - /user/*: Checks for Better Auth session cookie
 * - /admin/*: Checks for session + validates admin status from database
 * Full session verification remains enforced inside API routes via auth.api.getSession().
 */
export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  
  const sessionToken =
    request.cookies.get("better-auth.session_token")?.value ||
    request.cookies.get("__Secure-better-auth.session_token")?.value;

  // Check if accessing admin routes
  if (pathname.startsWith("/admin")) {
    // If not authenticated, redirect to signin
    if (!sessionToken) {
      return NextResponse.redirect(new URL("/signin", request.url));
    }

    // Get session to check admin status
    const session = await auth.api.getSession({
      headers: request.headers,
    });

    if (!session?.user?.email) {
      return NextResponse.redirect(new URL("/signin", request.url));
    }

    // Check if user is admin from database
    const user = await prisma.user.findUnique({
      where: { email: session.user.email },
      select: { isAdmin: true },
    });

    if (!user?.isAdmin) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    return NextResponse.next();
  }

  // User routes - only check for session token
  if (pathname.startsWith("/user")) {
    if (!sessionToken) {
      const signInUrl = new URL("/signin", request.url);
      return NextResponse.redirect(signInUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/user/:path*", "/admin/:path*"],
};
