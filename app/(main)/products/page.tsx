"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiJson, ApiError } from "@/lib/http";
import { km } from "@/lib/km-ui";
import {
  ProductsDataTable,
  type ProductRow,
  type ProductSortField,
} from "@/components/products/products-data-table";

type Category = { id: string; name: string };

function canManage(role: string | undefined) {
  return role === "ADMIN" || role === "MANAGER";
}

const p = km.products;
const c = km.common;

export default function ProductsPage() {
  const { data: session } = useSession();
  const role = session?.user?.role;
  const manage = canManage(role);

  const [items, setItems] = useState<ProductRow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [q, setQ] = useState("");
  const [debouncedQ, setDebouncedQ] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [sortBy, setSortBy] = useState<ProductSortField>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const pageSize = 10;

  useEffect(() => {
    const t = setTimeout(() => setDebouncedQ(q.trim()), 400);
    return () => clearTimeout(t);
  }, [q]);

  useEffect(() => {
    setPage(1);
  }, [debouncedQ, categoryId]);

  const handleSort = useCallback(
    (field: ProductSortField) => {
      if (field === sortBy) {
        setSortOrder((o) => (o === "asc" ? "desc" : "asc"));
      } else {
        setSortBy(field);
        setSortOrder("asc");
      }
    },
    [sortBy]
  );

  const load = useCallback(async () => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      sortBy,
      sortOrder,
    });
    if (debouncedQ) params.set("q", debouncedQ);
    if (categoryId) params.set("categoryId", categoryId);
    try {
      const data = await apiJson<{
        items: ProductRow[];
        total: number;
      }>(`/api/products?${params}`);
      setItems(data.items);
      setTotal(data.total);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : p.loadFail);
    }
  }, [page, debouncedQ, categoryId, sortBy, sortOrder]);

  useEffect(() => {
    apiJson<{ items: Category[] }>("/api/categories")
      .then((d) => setCategories(d.items ?? []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = useCallback(
    async (id: string) => {
      if (!confirm(p.deleteConfirm)) return;
      try {
        await apiJson(`/api/products/${id}`, { method: "DELETE" });
        toast.success(p.deleted);
        await load();
      } catch (e) {
        toast.error(e instanceof ApiError ? e.message : p.deleteFail);
      }
    },
    [load]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{p.title}</h1>
          <p className="text-sm text-zinc-500">{p.subtitle}</p>
        </div>
        {manage && (
          <Link
            href="/products/new"
            className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            {p.newProduct}
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        <Input
          placeholder={p.searchPlaceholder}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          className="max-w-md"
        />
        <select
          className="h-9 max-w-xs rounded-md border border-zinc-300 bg-white px-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="">{p.allCategories}</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <Button type="button" variant="outline" size="sm" onClick={() => load()}>
          {c.refresh}
        </Button>
      </div>

      <ProductsDataTable
        data={items}
        total={total}
        page={page}
        pageSize={pageSize}
        sortBy={sortBy}
        sortOrder={sortOrder}
        onPageChange={setPage}
        onSort={handleSort}
        canEdit={manage}
        canDelete={manage}
        onDelete={manage ? handleDelete : undefined}
      />
    </div>
  );
}
