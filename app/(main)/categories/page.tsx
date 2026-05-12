"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { apiJson, ApiError } from "@/lib/http";
import { km } from "@/lib/km-ui";

function canManage(role: string | undefined) {
  return role === "ADMIN" || role === "MANAGER";
}

type Category = { id: string; name: string; description: string | null };

const cat = km.categories;
const c = km.common;

export default function CategoriesPage() {
  const { data: session } = useSession();
  const manage = canManage(session?.user?.role);
  const [items, setItems] = useState<Category[]>([]);

  async function load() {
    try {
      const data = await apiJson<{ items: Category[] }>("/api/categories");
      setItems(data.items ?? []);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : cat.loadFail);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: string, name: string) {
    if (!confirm(cat.deleteConfirm(name))) return;
    try {
      await apiJson(`/api/categories/${id}`, { method: "DELETE" });
      toast.success(cat.deleted);
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : cat.deleteFail);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{cat.title}</h1>
          <p className="text-sm text-zinc-500">{cat.subtitle}</p>
        </div>
        {manage && (
          <Link
            href="/categories/new"
            className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {cat.newLink}
          </Link>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100 dark:bg-zinc-900">
            <tr>
              <th className="p-3">{cat.tableName}</th>
              <th className="p-3">{cat.tableDescription}</th>
              <th className="p-3 w-40">{c.actions}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="p-3 font-medium">{row.name}</td>
                <td className="p-3 text-zinc-600 dark:text-zinc-400">{row.description ?? "—"}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/categories/${row.id}`} className="text-blue-600 hover:underline">
                      {manage ? c.edit : c.view}
                    </Link>
                    {manage && (
                      <button
                        type="button"
                        className="text-red-600 hover:underline"
                        onClick={() => remove(row.id, row.name)}
                      >
                        {cat.deleteBtn}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
