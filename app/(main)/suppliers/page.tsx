"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { apiJson, ApiError } from "@/lib/http";
import { Button } from "@/components/ui/button";
import { km } from "@/lib/km-ui";

type Supplier = {
  id: string;
  name: string;
  companyName: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
};

function canManage(role: string | undefined) {
  return role === "ADMIN" || role === "MANAGER";
}

const s = km.suppliers;
const c = km.common;

export default function SuppliersPage() {
  const { data: session } = useSession();
  const manage = canManage(session?.user?.role);
  const [items, setItems] = useState<Supplier[]>([]);

  async function load() {
    try {
      const data = await apiJson<{ items: Supplier[] }>("/api/suppliers");
      setItems(data.items ?? []);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : s.loadFail);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function remove(id: string, name: string) {
    if (!confirm(s.deleteConfirm(name))) return;
    try {
      await apiJson(`/api/suppliers/${id}`, { method: "DELETE" });
      toast.success(s.deleted);
      load();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : s.deleteFail);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{s.title}</h1>
          <p className="text-sm text-zinc-500">{s.subtitle}</p>
        </div>
        {manage && (
          <Link
            href="/suppliers/new"
            className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {s.newLink}
          </Link>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="bg-zinc-100 dark:bg-zinc-900">
            <tr>
              <th className="p-3">{s.tableName}</th>
              <th className="p-3">{s.tableCompany}</th>
              <th className="p-3">{s.tablePhone}</th>
              <th className="p-3">{s.tableEmail}</th>
              <th className="p-3 w-40">{c.actions}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="p-3 font-medium">{row.name}</td>
                <td className="p-3">{row.companyName ?? "—"}</td>
                <td className="p-3">{row.phone ?? "—"}</td>
                <td className="p-3">{row.email ?? "—"}</td>
                <td className="p-3">
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/suppliers/${row.id}`} className="text-blue-600 hover:underline">
                      {manage ? c.edit : c.view}
                    </Link>
                    {manage && (
                      <button
                        type="button"
                        className="text-red-600 hover:underline"
                        onClick={() => remove(row.id, row.name)}
                      >
                        {s.deleteBtn}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Button type="button" variant="outline" size="sm" onClick={() => load()}>
        {c.refresh}
      </Button>
    </div>
  );
}
