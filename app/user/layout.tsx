"use client";

import ProtectedRoute from "@/components/ProtectedRoute";

/**
 * Semua halaman di /user butuh sesi login.
 * ProtectedRoute mengarahkan ke /signin kalau belum masuk.
 */
export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}
