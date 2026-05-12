"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatMoney } from "@/lib/format-currency";
import { km } from "@/lib/km-ui";

type Sale = {
  id: string;
  invoiceNumber: string;
  saleDate: string;
  totalAmount: number;
};

const sa = km.sales;

export default function SalesPage() {
  const [items, setItems] = useState<Sale[]>([]);

  useEffect(() => {
    fetch("/api/sales", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []));
  }, []);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">{sa.title}</h1>
          <p className="text-sm text-zinc-500">{sa.subtitle}</p>
        </div>
        <Link
          href="/sales/new"
          className="inline-flex h-9 items-center justify-center rounded-md bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {sa.newSaleBtn}
        </Link>
      </div>

      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100 dark:bg-zinc-900">
            <tr>
              <th className="p-3">{sa.tableInvoice}</th>
              <th className="p-3">{sa.tableDate}</th>
              <th className="p-3 text-right">{sa.tableTotal}</th>
              <th className="p-3" />
            </tr>
          </thead>
          <tbody>
            {items.map((row) => (
              <tr key={row.id} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="p-3 font-mono text-xs">{row.invoiceNumber}</td>
                <td className="p-3 text-zinc-600 dark:text-zinc-400">
                  {new Date(row.saleDate).toLocaleString()}
                </td>
                <td className="p-3 text-right tabular-nums">{formatMoney(row.totalAmount)}</td>
                <td className="p-3">
                  <Link href={`/sales/${row.id}`} className="text-blue-600 hover:underline">
                    {sa.receiptLink}
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
