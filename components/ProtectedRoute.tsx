"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { authClient } from "@/lib/auth-client";

interface ProtectedRouteProps {
  children: React.ReactNode;
  redirectTo?: string;
}

export default function ProtectedRoute({
  children,
  redirectTo = "/masuk",
}: ProtectedRouteProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.push(redirectTo);
    }
  }, [session, isPending, router, redirectTo]);

  // Show loading state
  if (isPending) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0B0D09]">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C5F154] mx-auto"></div>
          <p className="text-sm text-[#8E9585]">Memuat...</p>
        </div>
      </div>
    );
  }

  // If not logged in, don't render children
  if (!session?.user) {
    return null;
  }

  // User is authenticated, render children
  return <>{children}</>;
}
