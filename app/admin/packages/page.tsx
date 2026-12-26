"use client";

import { useEffect, useState } from "react";
import AdminShell from "@/components/AdminShell";
import { Card } from "@/components/kinetic/card";
import { Badge } from "@/components/kinetic/badge";
import { Button } from "@/components/kinetic/button";
import { Input } from "@/components/kinetic/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/kinetic/dialog";
import { Edit2, Plus, Trash2, ChevronLeft, ChevronRight } from "lucide-react";

type Package = {
  id: string;
  name: string;
  description: string | null;
  tokens: number;
  price: number;
  isActive: boolean;
  _count: {
    userPackages: number;
  };
};

type PackagesResponse = {
  packages: Package[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

type PackageForm = {
  name: string;
  description: string;
  tokens: number;
  price: number;
  isActive: boolean;
};

export default function AdminPackagesPage() {
  const [data, setData] = useState<PackagesResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<Package | null>(null);
  const [form, setForm] = useState<PackageForm>({
    name: "",
    description: "",
    tokens: 0,
    price: 0,
    isActive: true,
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadPackages();
  }, [page]);

  const loadPackages = () => {
    setLoading(true);
    fetch(`/api/admin/packages?page=${page}&limit=20`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setData(result.data);
        }
      })
      .finally(() => setLoading(false));
  };

  const handleEdit = (pkg: Package) => {
    setEditingPackage(pkg);
    setForm({
      name: pkg.name,
      description: pkg.description || "",
      tokens: pkg.tokens,
      price: pkg.price,
      isActive: pkg.isActive,
    });
  };

  const handleCreate = () => {
    setCreating(true);
    setForm({
      name: "",
      description: "",
      tokens: 0,
      price: 0,
      isActive: true,
    });
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const url = editingPackage
        ? `/api/admin/packages/${editingPackage.id}`
        : "/api/admin/packages";
      const method = editingPackage ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const result = await res.json();
      if (result.success) {
        loadPackages();
        setEditingPackage(null);
        setCreating(false);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleting) return;

    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/packages/${deleting.id}`, {
        method: "DELETE",
      });

      const result = await res.json();
      if (result.success) {
        loadPackages();
        setDeleting(null);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AdminShell
      pageTitle="Token Packages"
      pageSubtitle="Manage token packages available for purchase"
      actionButton={
        <Button size="sm" onClick={handleCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Create Package
        </Button>
      }
    >
      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-16 text-kinetic-muted">
            <div className="animate-spin h-8 w-8 border-4 border-kinetic-accent border-t-transparent rounded-full mx-auto mb-4" />
            Loading packages...
          </div>
        ) : (
          <>
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-kinetic-border">
                      <th className="text-left py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Package Name
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Tokens
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Price
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Sold
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Status
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {data?.packages.map((pkg) => (
                      <tr
                        key={pkg.id}
                        className="border-b border-kinetic-border hover:bg-kinetic-bg transition-colors"
                      >
                        <td className="py-4 px-6">
                          <p className="font-medium">{pkg.name}</p>
                          {pkg.description && (
                            <p className="text-sm text-kinetic-muted mt-1">
                              {pkg.description}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-6 text-center font-semibold">
                          {pkg.tokens.toLocaleString()}
                        </td>
                        <td className="py-4 px-6 text-center font-semibold">
                          Rp {pkg.price.toLocaleString("id-ID")}
                        </td>
                        <td className="py-4 px-6 text-center">
                          {pkg._count.userPackages}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <Badge variant={pkg.isActive ? "success" : "danger"}>
                            {pkg.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEdit(pkg)}
                            >
                              <Edit2 className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setDeleting(pkg)}
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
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
                  Page {data.pagination.page} of {data.pagination.totalPages}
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

        {/* Create/Edit Dialog */}
        <Dialog
          open={creating || editingPackage !== null}
          onOpenChange={(open) => {
            if (!open) {
              setCreating(false);
              setEditingPackage(null);
            }
          }}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {creating ? "Create Package" : "Edit Package"}
              </DialogTitle>
              <DialogDescription>
                {creating
                  ? "Create a new token package"
                  : "Update package information"}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g., Starter Pack"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <Input
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  placeholder="Optional description"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Tokens
                  </label>
                  <Input
                    type="number"
                    value={form.tokens}
                    onChange={(e) =>
                      setForm({ ...form, tokens: parseInt(e.target.value) })
                    }
                    placeholder="1000000"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Price (IDR)
                  </label>
                  <Input
                    type="number"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: parseFloat(e.target.value) })
                    }
                    placeholder="50000"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={form.isActive}
                  onChange={(e) =>
                    setForm({ ...form, isActive: e.target.checked })
                  }
                  className="w-4 h-4 rounded border-kinetic-border"
                />
                <label htmlFor="isActive" className="text-sm font-medium">
                  Active
                </label>
              </div>
            </div>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => {
                  setCreating(false);
                  setEditingPackage(null);
                }}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button onClick={handleSubmit} disabled={submitting}>
                {submitting
                  ? "Saving..."
                  : creating
                  ? "Create Package"
                  : "Update Package"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Delete Dialog */}
        <Dialog
          open={deleting !== null}
          onOpenChange={(open) => !open && setDeleting(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Delete Package</DialogTitle>
              <DialogDescription>
                Are you sure you want to delete "{deleting?.name}"? This action
                cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setDeleting(null)}
                disabled={submitting}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                disabled={submitting}
              >
                {submitting ? "Deleting..." : "Delete"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminShell>
  );
}
