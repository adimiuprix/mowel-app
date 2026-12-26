"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AdminShell from "@/components/AdminShell";
import { Card } from "@/components/kinetic/card";
import { Badge } from "@/components/kinetic/badge";
import { Input } from "@/components/kinetic/input";
import { Button } from "@/components/kinetic/button";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

type User = {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  isActive: boolean;
  _count: {
    apiKeys: number;
    transactions: number;
  };
};

type UsersResponse = {
  users: User[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export default function AdminUsersPage() {
  const [data, setData] = useState<UsersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "20",
    });
    if (search) params.set("search", search);

    fetch(`/api/admin/users?${params}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setData(result.data);
        }
      })
      .finally(() => setLoading(false));
  }, [page, search]);

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <AdminShell
      pageTitle="Users"
      pageSubtitle="Manage all users in your platform"
    >
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-kinetic-muted" />
          <Input
            type="text"
            placeholder="Search by email or name..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Users Table */}
        {loading ? (
          <div className="text-center py-16 text-kinetic-muted">
            <div className="animate-spin h-8 w-8 border-4 border-kinetic-accent border-t-transparent rounded-full mx-auto mb-4" />
            Loading users...
          </div>
        ) : (
          <>
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-kinetic-border">
                      <th className="text-left py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        User
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Email
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        API Keys
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Transactions
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Status
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Joined
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.users.map((user) => (
                      <tr
                        key={user.id}
                        className="border-b border-kinetic-border hover:bg-kinetic-bg transition-colors"
                      >
                        <td className="py-4 px-6">
                          <p className="font-medium">
                            {user.name || "No Name"}
                          </p>
                        </td>
                        <td className="py-4 px-6 text-sm text-kinetic-muted">
                          {user.email}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm font-semibold">
                            {user._count.apiKeys}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <span className="text-sm font-semibold">
                            {user._count.transactions}
                          </span>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <Badge
                            variant={user.isActive ? "success" : "danger"}
                          >
                            {user.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-center text-sm text-kinetic-muted">
                          {new Date(user.createdAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <Link href={`/admin/users/${user.id}`}>
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Pagination */}
            {data && data.pagination.totalPages > 1 && (
              <div className="flex items-center justify-between">
                <p className="text-sm text-kinetic-muted">
                  Showing {((data.pagination.page - 1) * data.pagination.limit) + 1} to{" "}
                  {Math.min(
                    data.pagination.page * data.pagination.limit,
                    data.pagination.total
                  )}{" "}
                  of {data.pagination.total} users
                </p>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => p + 1)}
                    disabled={page >= data.pagination.totalPages}
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </AdminShell>
  );
}
