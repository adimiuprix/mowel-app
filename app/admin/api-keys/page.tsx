"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { Card } from "@/components/kinetic/card";
import { Badge } from "@/components/kinetic/badge";
import { Input } from "@/components/kinetic/input";
import { Button } from "@/components/kinetic/button";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";

type ApiKey = {
  id: string;
  name: string;
  createdAt: string;
  isActive: boolean;
  user: {
    email: string;
    name: string | null;
  };
  _count: {
    usageLogs: number;
  };
};

type ApiKeysResponse = {
  apiKeys: ApiKey[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export default function AdminApiKeysPage() {
  const [data, setData] = useState<ApiKeysResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadApiKeys();
  }, [page, search]);

  const loadApiKeys = () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "20",
    });
    if (search) params.set("search", search);

    fetch(`/api/admin/api-keys?${params}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setData(result.data);
        }
      })
      .finally(() => setLoading(false));
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };

  return (
    <AdminShell
      pageTitle="API Keys"
      pageSubtitle="Monitor all API keys across the platform"
    >
      <div className="space-y-6">
        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-kinetic-muted" />
          <Input
            type="text"
            placeholder="Search by key name or user email..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-10"
          />
        </div>

        {loading ? (
          <div className="text-center py-16 text-kinetic-muted">
            <div className="animate-spin h-8 w-8 border-4 border-kinetic-accent border-t-transparent rounded-full mx-auto mb-4" />
            Loading API keys...
          </div>
        ) : (
          <>
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-kinetic-border">
                      <th className="text-left py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Key Name
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Owner
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Usage Count
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Status
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Created
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.apiKeys.map((key) => (
                      <tr
                        key={key.id}
                        className="border-b border-kinetic-border hover:bg-kinetic-bg transition-colors"
                      >
                        <td className="py-4 px-6">
                          <p className="font-medium font-mono text-sm">
                            {key.name}
                          </p>
                        </td>
                        <td className="py-4 px-6">
                          <p className="font-medium">
                            {key.user.name || "No Name"}
                          </p>
                          <p className="text-sm text-kinetic-muted">
                            {key.user.email}
                          </p>
                        </td>
                        <td className="py-4 px-6 text-center font-semibold">
                          {key._count.usageLogs.toLocaleString()}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <Badge
                            variant={key.isActive ? "success" : "danger"}
                          >
                            {key.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-center text-sm text-kinetic-muted">
                          {new Date(key.createdAt).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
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
                  Showing{" "}
                  {(data.pagination.page - 1) * data.pagination.limit + 1} to{" "}
                  {Math.min(
                    data.pagination.page * data.pagination.limit,
                    data.pagination.total
                  )}{" "}
                  of {data.pagination.total} API keys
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
