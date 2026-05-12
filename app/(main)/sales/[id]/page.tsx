"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatMoney } from "@/lib/format-currency";
import { Button } from "@/components/ui/button";
import { km } from "@/lib/km-ui";

type Sale = {
  id: string;
  invoiceNumber: string;
  saleDate: string;
  totalAmount: number;
  items: {
    quantity: number;
    price: number;
    subtotal: number;
    product: { name: string; productCode: string };
  }[];
};

const sa = km.sales;
const c = km.common;

export default function SaleReceiptPage() {
  const params = useParams();
  const id = params.id as string;
  const [sale, setSale] = useState<Sale | null>(null);

  useEffect(() => {
    fetch(`/api/sales/${id}`, { credentials: "include" })
      .then((r) => r.json())
      .then(setSale);
  }, [id]);

  if (!sale) return <p className="text-zinc-500">{c.loading}</p>;

  return (
    <div className="mx-auto max-w-lg space-y-4 print:max-w-none">
      <div className="flex items-center justify-between print:hidden">
        <Link href="/sales" className="text-sm text-blue-600 hover:underline">
          {sa.backToSales}
        </Link>
        <Button type="button" variant="outline" size="sm" onClick={() => window.print()}>
          {sa.printReceiptBtn}
        </Button>
      </div>

      <div className="rounded-lg border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-950">
        <h1 className="text-center text-lg font-semibold">{sa.receiptTitle}</h1>
        <p className="mt-2 text-center text-sm text-zinc-500">{sale.invoiceNumber}</p>
        <p className="text-center text-xs text-zinc-500">
          {new Date(sale.saleDate).toLocaleString()}
        </p>

        <table className="mt-6 w-full text-sm">
          <thead>
            <tr className="border-b border-zinc-200 text-left dark:border-zinc-800">
              <th className="py-2">{sa.item}</th>
              <th className="py-2 text-right">{c.qty}</th>
              <th className="py-2 text-right">{sa.price}</th>
              <th className="py-2 text-right">{sa.subtotal}</th>
            </tr>
          </thead>
          <tbody>
            {sale.items.map((i) => (
              <tr key={i.product.productCode + i.quantity} className="border-b border-zinc-100 dark:border-zinc-900">
                <td className="py-2">
                  <div className="font-medium">{i.product.name}</div>
                  <div className="text-xs text-zinc-500">{i.product.productCode}</div>
                </td>
                <td className="py-2 text-right tabular-nums">{i.quantity}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(i.price)}</td>
                <td className="py-2 text-right tabular-nums">{formatMoney(i.subtotal)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 flex justify-end border-t border-zinc-200 pt-4 text-lg font-semibold dark:border-zinc-800">
          {sa.totalLabel} {formatMoney(sale.totalAmount)}
        </div>
      </div>
    </div>
  );
}
