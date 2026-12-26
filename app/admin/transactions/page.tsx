"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { Card } from "@/components/kinetic/card";
import { Badge } from "@/components/kinetic/badge";
import { Button } from "@/components/kinetic/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Transaction = {
  id: string;
  amount: number;
  status: string;
  createdAt: string;
  user: {
    email: string;
    name: string | null;
  };
  package: {
    name: string;
    tokens: number;
  } | null;
};

type TransactionsResponse = {
  transactions: Transaction[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export default function AdminTransactionsPage() {
  const [data, setData] = useState<TransactionsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string>("");

  useEffect(() => {
    loadTransactions();
  }, [page, statusFilter]);

  const loadTransactions = () => {
    setLoading(true);
    const params = new URLSearchParams({
      page: page.toString(),
      limit: "20",
    });
    if (statusFilter) params.set("status", statusFilter);

    fetch(`/api/admin/transactions?${params}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setData(result.data);
        }
      })
      .finally(() => setLoading(false));
  };

  return (
    <AdminShell
      pageTitle="Transactions"
      pageSubtitle="All platform transactions and payments"
    >
      <div className="space-y-6">
        {/* Filter */}
        <div className="flex gap-2">
          <Button
            variant={statusFilter === "" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setStatusFilter("");
              setPage(1);
            }}
          >
            All
          </Button>
          <Button
            variant={statusFilter === "SUCCESS" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setStatusFilter("SUCCESS");
              setPage(1);
            }}
          >
            Success
          </Button>
          <Button
            variant={statusFilter === "PENDING" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setStatusFilter("PENDING");
              setPage(1);
            }}
          >
            Pending
          </Button>
          <Button
            variant={statusFilter === "FAILED" ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setStatusFilter("FAILED");
              setPage(1);
            }}
          >
            Failed
          </Button>
        </div>

        {loading ? (
          <div className="text-center py-16 text-kinetic-muted">
            <div className="animate-spin h-8 w-8 border-4 border-kinetic-accent border-t-transparent rounded-full mx-auto mb-4" />
            Loading transactions...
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
                        Package
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Amount
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Status
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Date
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.transactions.map((tx) => (
                      <tr
                        key={tx.id}
                        className="border-b border-kinetic-border hover:bg-kinetic-bg transition-colors"
                      >
                        <td className="py-4 px-6">
                          <p className="font-medium">
                            {tx.user.name || "No Name"}
                          </p>
                          <p className="text-sm text-kinetic-muted">
                            {tx.user.email}
                          </p>
                        </td>
                        <td className="py-4 px-6">
                          {tx.package ? (
                            <>
                              <p className="font-medium">{tx.package.name}</p>
                              <p className="text-sm text-kinetic-muted">
                                {tx.package.tokens.toLocaleString()} tokens
                              </p>
                            </>
                          ) : (
                            <span className="text-kinetic-muted">-</span>
                          )}
                        </td>
                        <td className="py-4 px-6 text-center font-semibold">
                          Rp {tx.amount.toLocaleString("id-ID")}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <Badge
                            variant={
                              tx.status === "SUCCESS"
                                ? "success"
                                : tx.status === "PENDING"
                                ? "warning"
                                : "danger"
                            }
                          >
                            {tx.status}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-center text-sm text-kinetic-muted">
                          {new Date(tx.createdAt).toLocaleString("id-ID", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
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
                  of {data.pagination.total} transactions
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
