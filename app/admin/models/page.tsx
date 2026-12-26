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
  DialogTrigger,
} from "@/components/kinetic/dialog";
import { Edit2, ChevronLeft, ChevronRight } from "lucide-react";

type Model = {
  id: string;
  name: string;
  description: string | null;
  openRouterModelName: string;
  inputPricePerToken: number;
  outputPricePerToken: number;
  isActive: boolean;
};

type ModelsResponse = {
  models: Model[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};

export default function AdminModelsPage() {
  const [data, setData] = useState<ModelsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [editingModel, setEditingModel] = useState<Model | null>(null);
  const [editForm, setEditForm] = useState({
    name: "",
    description: "",
    openRouterModelName: "",
    inputPricePerToken: 0,
    outputPricePerToken: 0,
    isActive: true,
  });
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadModels();
  }, [page]);

  const loadModels = () => {
    setLoading(true);
    fetch(`/api/admin/models?page=${page}&limit=20`)
      .then((res) => res.json())
      .then((result) => {
        if (result.success) {
          setData(result.data);
        }
      })
      .finally(() => setLoading(false));
  };

  const handleEdit = (model: Model) => {
    setEditingModel(model);
    setEditForm({
      name: model.name,
      description: model.description || "",
      openRouterModelName: model.openRouterModelName,
      inputPricePerToken: model.inputPricePerToken,
      outputPricePerToken: model.outputPricePerToken,
      isActive: model.isActive,
    });
  };

  const handleUpdate = async () => {
    if (!editingModel) return;

    setUpdating(true);
    try {
      const res = await fetch(`/api/admin/models/${editingModel.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editForm),
      });

      const result = await res.json();
      if (result.success) {
        loadModels();
        setEditingModel(null);
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <AdminShell
      pageTitle="Models"
      pageSubtitle="Manage AI models available on the platform"
    >
      <div className="space-y-6">
        {loading ? (
          <div className="text-center py-16 text-kinetic-muted">
            <div className="animate-spin h-8 w-8 border-4 border-kinetic-accent border-t-transparent rounded-full mx-auto mb-4" />
            Loading models...
          </div>
        ) : (
          <>
            <Card>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-kinetic-border">
                      <th className="text-left py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Model Name
                      </th>
                      <th className="text-left py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        OpenRouter Name
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Input Price
                      </th>
                      <th className="text-center py-4 px-6 text-sm font-semibold text-kinetic-muted">
                        Output Price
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
                    {data?.models.map((model, index) => (
                      <tr
                        key={model.id || `model-${index}`}
                        className="border-b border-kinetic-border hover:bg-kinetic-bg transition-colors"
                      >
                        <td className="py-4 px-6">
                          <p className="font-medium">{model.name}</p>
                          {model.description && (
                            <p className="text-sm text-kinetic-muted mt-1">
                              {model.description}
                            </p>
                          )}
                        </td>
                        <td className="py-4 px-6 text-sm text-kinetic-muted">
                          {model.openRouterModelName}
                        </td>
                        <td className="py-4 px-6 text-center text-sm font-mono">
                          {model.inputPricePerToken != null 
                            ? model.inputPricePerToken.toFixed(8)
                            : 'N/A'}
                        </td>
                        <td className="py-4 px-6 text-center text-sm font-mono">
                          {model.outputPricePerToken != null
                            ? model.outputPricePerToken.toFixed(8)
                            : 'N/A'}
                        </td>
                        <td className="py-4 px-6 text-center">
                          <Badge
                            variant={model.isActive ? "success" : "danger"}
                          >
                            {model.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(model)}
                          >
                            <Edit2 className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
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

        {/* Edit Dialog */}
        <Dialog
          open={editingModel !== null}
          onOpenChange={(open) => !open && setEditingModel(null)}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Edit Model</DialogTitle>
              <DialogDescription>
                Update model information and pricing
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <Input
                  value={editForm.name}
                  onChange={(e) =>
                    setEditForm({ ...editForm, name: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  Description
                </label>
                <Input
                  value={editForm.description}
                  onChange={(e) =>
                    setEditForm({ ...editForm, description: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">
                  OpenRouter Model Name
                </label>
                <Input
                  value={editForm.openRouterModelName}
                  onChange={(e) =>
                    setEditForm({
                      ...editForm,
                      openRouterModelName: e.target.value,
                    })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Input Price
                  </label>
                  <Input
                    type="number"
                    step="0.00000001"
                    value={editForm.inputPricePerToken}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        inputPricePerToken: parseFloat(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Output Price
                  </label>
                  <Input
                    type="number"
                    step="0.00000001"
                    value={editForm.outputPricePerToken}
                    onChange={(e) =>
                      setEditForm({
                        ...editForm,
                        outputPricePerToken: parseFloat(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="isActive"
                  checked={editForm.isActive}
                  onChange={(e) =>
                    setEditForm({ ...editForm, isActive: e.target.checked })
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
                onClick={() => setEditingModel(null)}
                disabled={updating}
              >
                Cancel
              </Button>
              <Button onClick={handleUpdate} disabled={updating}>
                {updating ? "Updating..." : "Update Model"}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </AdminShell>
  );
}
