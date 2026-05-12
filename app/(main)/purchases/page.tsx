"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/format-currency";
import { toast } from "sonner";
import { apiJson, ApiError } from "@/lib/http";
import { Button } from "@/components/ui/button";
import { km } from "@/lib/km-ui";

type Purchase = {
  id: string;
  purchaseDate: string;
  totalAmount: number;
  supplier: { name: string };
  items: { quantity: number; product: { name: string } }[];
};

const pu = km.purchases;
const c = km.common;

export default function PurchasesPage() {
  const [items, setItems] = useState<Purchase[]>([]);

  async function load() {
    try {
      const data = await apiJson<{ items: Purchase[] }>("/api/purchases");
      setItems(data.items ?? []);
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : pu.loadFail);
    }
  }

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{pu.title}</h1>
          <p className="text-sm text-zinc-500">{pu.subtitle}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => load()}>
            {c.refresh}
          </Button>
          <Link
            href="/purchases/new"
            className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
          >
            {pu.newPurchaseBtn}
          </Link>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((row) => (
          <div
            key={row.id}
            className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <span className="font-medium">{row.supplier.name}</span>
              <span className="text-zinc-500">{new Date(row.purchaseDate).toLocaleString()}</span>
              <div className="flex items-center gap-3">
                <span className="font-semibold">{formatMoney(row.totalAmount)}</span>
                <Link href={`/purchases/${row.id}`} className="text-blue-600 hover:underline">
                  {pu.viewDetail}
                </Link>
              </div>
            </div>
            <ul className="mt-2 list-inside list-disc text-sm text-zinc-600 dark:text-zinc-400">
              {row.items.map((i) => (
                <li key={i.product.name + i.quantity}>
                  {i.product.name} × {i.quantity}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
