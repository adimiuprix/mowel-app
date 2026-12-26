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
  redirectTo = "/signin",
}: ProtectedRouteProps) {
  const router = useRouter();
  const { data: session, isPending } = authClient.useSession();

  useEffect(() => {
    if (!isPending && !session?.user) {
      router.replace(redirectTo);
    }
  }, [session, isPending, router, redirectTo]);

  // Children harus selalu dirender, termasuk saat SSR/prerender di mana sesi
  // belum tersedia. Kalau tidak, segmen halaman di bawahnya dianggap "dropped"
  // dan validasi instant navigation gagal
  // (nextjs.org/docs/messages/instant-unrendered-segment).
  // Pengalihan ke /signin tetap terjadi lewat effect di atas.
  return <>{children}</>;
}
