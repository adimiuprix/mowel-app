"use client";

import { useEffect, useState, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import AdminShell from "@/components/AdminShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/kinetic/card";
import { Badge } from "@/components/kinetic/badge";
import { Button } from "@/components/kinetic/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/kinetic/dialog";
import { Ban, CheckCircle2, Key, CreditCard, Package } from "lucide-react";

type UserDetail = {
  id: string;
  email: string;
  name: string | null;
  createdAt: string;
  isActive: boolean;
  stats: {
    totalSpent: number;
    totalTokensUsed: number;
  };
  apiKeys: Array<{
    id: string;
    name: string;
    createdAt: string;
    isActive: boolean;
  }>;
  transactions: Array<{
    id: string;
    amount: number;
    status: string;
    createdAt: string;
  }>;
  tokenPackages: Array<{
    id: string;
    remainingTokens: number;
    createdAt: string;
    package: {
      name: string;
      tokens: number;
    };
  }>;
};

function AdminUserDetailContent() {
  const params = useParams();
  const router = useRouter();
  const userId = params.id as string;

  const [user, setUser] = useState<UserDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (!userId) return;

    fetch(`/api/admin/users/${userId}`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setUser(result.data);
        }
      })
      .finally(() => setLoading(false));
  }, [userId]);

  const handleToggleStatus = async () => {
    if (!user) return;

    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive: !user.isActive }),
      });

      const result = await res.json();
      if (result.success) {
        setUser({ ...user, isActive: !user.isActive });
      }
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <AdminShell pageTitle="User Details" pageSubtitle="Loading user information...">
        <div className="text-center py-16 text-kinetic-muted">
          <div className="animate-spin h-8 w-8 border-4 border-kinetic-accent border-t-transparent rounded-full mx-auto mb-4" />
          Loading...
        </div>
      </AdminShell>
    );
  }

  if (!user) {
    return (
      <AdminShell pageTitle="User Details" pageSubtitle="User not found">
        <Card>
          <CardContent className="py-16 text-center">
            <p className="text-kinetic-muted">User not found</p>
            <Button
              variant="outline"
              onClick={() => router.push("/admin/users")}
              className="mt-4"
            >
              Back to Users
            </Button>
          </CardContent>
        </Card>
      </AdminShell>
    );
  }

  return (
    <AdminShell
      pageTitle="User Details"
      pageSubtitle={user.email}
      actionButton={
        <Dialog>
          <DialogTrigger asChild>
            <Button
              variant={user.isActive ? "danger" : "default"}
              size="sm"
            >
              {user.isActive ? (
                <>
                  <Ban className="w-4 h-4 mr-2" />
                  Deactivate
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Activate
                </>
              )}
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {user.isActive ? "Deactivate" : "Activate"} User
              </DialogTitle>
              <DialogDescription>
                {user.isActive
                  ? "This will deactivate the user and all their API keys. They won't be able to use the platform."
                  : "This will reactivate the user. They will be able to use the platform again."}
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant={user.isActive ? "danger" : "default"}
                onClick={handleToggleStatus}
                disabled={updating}
              >
                {updating ? "Updating..." : "Confirm"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      }
    >
      <div className="space-y-6">
        {/* User Info */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardContent className="pt-6">
              <div className="text-center">
                <div className="w-20 h-20 rounded-full bg-kinetic-accent/10 flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl font-bold text-kinetic-accent">
                    {(user.name || user.email).charAt(0).toUpperCase()}
                  </span>
                </div>
                <h3 className="text-xl font-bold">{user.name || "No Name"}</h3>
                <p className="text-sm text-kinetic-muted mt-1">{user.email}</p>
                <div className="mt-4">
                  <Badge variant={user.isActive ? "success" : "danger"}>
                    {user.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Total Spent</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                Rp {user.stats.totalSpent.toLocaleString("id-ID")}
              </div>
              <p className="text-sm text-kinetic-muted mt-2">
                From {user.transactions.length} transactions
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Tokens Used</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold">
                {(user.stats.totalTokensUsed / 1_000_000).toFixed(2)}M
              </div>
              <p className="text-sm text-kinetic-muted mt-2">
                Total tokens consumed
              </p>
            </CardContent>
          </Card>
        </div>

        {/* API Keys */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Key className="w-5 h-5 text-kinetic-accent" />
              <CardTitle>API Keys ({user.apiKeys.length})</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {user.apiKeys.length === 0 ? (
              <p className="text-sm text-kinetic-muted text-center py-8">
                No API keys yet
              </p>
            ) : (
              <div className="space-y-3">
                {user.apiKeys.map((key) => (
                  <div
                    key={key.id}
                    className="flex items-center justify-between p-4 bg-kinetic-bg rounded-lg border border-kinetic-border"
                  >
                    <div>
                      <p className="font-medium">{key.name}</p>
                      <p className="text-sm text-kinetic-muted">
                        Created{" "}
                        {new Date(key.createdAt).toLocaleDateString("id-ID")}
                      </p>
                    </div>
                    <Badge variant={key.isActive ? "success" : "danger"}>
                      {key.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Token Packages */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Package className="w-5 h-5 text-kinetic-accent" />
              <CardTitle>Token Packages ({user.tokenPackages.length})</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {user.tokenPackages.length === 0 ? (
              <p className="text-sm text-kinetic-muted text-center py-8">
                No token packages
              </p>
            ) : (
              <div className="space-y-3">
                {user.tokenPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex items-center justify-between p-4 bg-kinetic-bg rounded-lg border border-kinetic-border"
                  >
                    <div>
                      <p className="font-medium">{pkg.package.name}</p>
                      <p className="text-sm text-kinetic-muted">
                        {pkg.remainingTokens.toLocaleString()} /{" "}
                        {pkg.package.tokens.toLocaleString()} tokens remaining
                      </p>
                    </div>
                    <Badge variant="info">
                      {Math.round(
                        (pkg.remainingTokens / pkg.package.tokens) * 100
                      )}
                      % left
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-kinetic-accent" />
              <CardTitle>Recent Transactions</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {user.transactions.length === 0 ? (
              <p className="text-sm text-kinetic-muted text-center py-8">
                No transactions yet
              </p>
            ) : (
              <div className="space-y-3">
                {user.transactions.map((tx) => (
                  <div
                    key={tx.id}
                    className="flex items-center justify-between p-4 bg-kinetic-bg rounded-lg border border-kinetic-border"
                  >
                    <div>
                      <p className="font-medium">
                        Rp {tx.amount.toLocaleString("id-ID")}
                      </p>
                      <p className="text-sm text-kinetic-muted">
                        {new Date(tx.createdAt).toLocaleString("id-ID")}
                      </p>
                    </div>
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
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminShell>
  );
}

export default function AdminUserDetailPage() {
  return (
    <Suspense
      fallback={
        <AdminShell pageTitle="User Details" pageSubtitle="Loading...">
          <div className="text-center py-16 text-[var(--kinetic-muted)]">
            <div className="animate-spin h-8 w-8 border-4 border-[var(--kinetic-accent)] border-t-transparent rounded-full mx-auto mb-4" />
            Loading user details...
          </div>
        </AdminShell>
      }
    >
      <AdminUserDetailContent />
    </Suspense>
  );
}
