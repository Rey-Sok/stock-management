"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { formatMoney } from "@/lib/format-currency";
import { toast } from "sonner";
import { apiJson, ApiError } from "@/lib/http";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { km } from "@/lib/km-ui";

type PurchaseDetail = {
  id: string;
  purchaseDate: string;
  totalAmount: number;
  supplier: { name: string; companyName: string | null; email: string | null; phone: string | null };
  createdBy: { id: string; name: string | null; email: string } | null;
  items: {
    id: string;
    quantity: number;
    costPrice: number;
    subtotal: number;
    product: { id: string; name: string; productCode: string };
  }[];
};

const pu = km.purchases;
const c = km.common;

export default function PurchaseDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const [row, setRow] = useState<PurchaseDetail | null>(null);

  useEffect(() => {
    apiJson<PurchaseDetail>(`/api/purchases/${id}`)
      .then(setRow)
      .catch((e) => toast.error(e instanceof ApiError ? e.message : c.notFound));
  }, [id]);

  if (!row) return <p className="text-sm text-zinc-500">{c.loading}</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{pu.detailTitle}</h1>
        <Link href="/purchases" className="text-sm font-medium text-blue-600 hover:underline">
          {pu.backToList}
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{pu.summary}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-zinc-500">{pu.supplier}</span>
            <span className="font-medium">{row.supplier.name}</span>
          </div>
          {row.supplier.companyName && (
            <div className="flex justify-between">
              <span className="text-zinc-500">{pu.company}</span>
              <span>{row.supplier.companyName}</span>
            </div>
          )}
          <div className="flex justify-between">
            <span className="text-zinc-500">{c.date}</span>
            <span>{new Date(row.purchaseDate).toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-500">{pu.recordedBy}</span>
            <span>{row.createdBy?.name ?? row.createdBy?.email ?? "—"}</span>
          </div>
          <div className="flex justify-between border-t border-zinc-200 pt-2 text-base font-semibold dark:border-zinc-800">
            <span>{c.total}</span>
            <span>{formatMoney(row.totalAmount)}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>{pu.lineItems}</CardTitle>
        </CardHeader>
        <CardContent>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-zinc-200 text-left dark:border-zinc-800">
                <th className="pb-2">{pu.product}</th>
                <th className="pb-2 text-right">{c.qty}</th>
                <th className="pb-2 text-right">{pu.unitCostTh}</th>
                <th className="pb-2 text-right">{pu.subtotal}</th>
              </tr>
            </thead>
            <tbody>
              {row.items.map((i) => (
                <tr key={i.id} className="border-b border-zinc-100 dark:border-zinc-900">
                  <td className="py-2">
                    <div className="font-medium">{i.product.name}</div>
                    <div className="text-xs text-zinc-500">{i.product.productCode}</div>
                  </td>
                  <td className="py-2 text-right tabular-nums">{i.quantity}</td>
                  <td className="py-2 text-right tabular-nums">{formatMoney(i.costPrice)}</td>
                  <td className="py-2 text-right tabular-nums">{formatMoney(i.subtotal)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
