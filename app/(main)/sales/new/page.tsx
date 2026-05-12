"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { km } from "@/lib/km-ui";

type Product = { id: string; name: string; productCode: string; price: number; quantity: number };

type Line = { productId: string; quantity: string; price: string };

const sa = km.sales;
const c = km.common;

export default function NewSalePage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [lines, setLines] = useState<Line[]>([{ productId: "", quantity: "1", price: "" }]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/products?pageSize=200", { credentials: "include" })
      .then((r) => r.json())
      .then((d) => setProducts(d.items ?? []));
  }, []);

  function setLine(i: number, patch: Partial<Line>) {
    setLines((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }

  function onProductPick(i: number, productId: string) {
    const pr = products.find((p) => p.id === productId);
    setLine(i, {
      productId,
      price: pr ? String(pr.price) : "",
    });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    setLoading(true);
    const items = lines
      .filter((l) => l.productId)
      .map((l) => ({
        productId: l.productId,
        quantity: Number(l.quantity),
        price: Number(l.price),
      }));
    const res = await fetch("/api/sales", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(typeof j.error === "string" ? j.error : sa.submitFail);
      return;
    }
    const sale = await res.json();
    router.push(`/sales/${sale.id}`);
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{sa.newTitle}</h1>
        <Link href="/sales" className="text-sm font-medium text-blue-600 hover:underline">
          {sa.back}
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{sa.lineItems}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            {lines.map((line, i) => (
              <div
                key={i}
                className="grid gap-2 rounded-md border border-zinc-200 p-3 sm:grid-cols-4 dark:border-zinc-800"
              >
                <select
                  className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm sm:col-span-2 dark:border-zinc-600 dark:bg-zinc-950"
                  value={line.productId}
                  onChange={(e) => onProductPick(i, e.target.value)}
                  required
                >
                  <option value="">{sa.selectProduct}</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.productCode} — {p.name} ({sa.stockWord} {p.quantity})
                    </option>
                  ))}
                </select>
                <Input
                  type="number"
                  min="1"
                  placeholder={sa.qty}
                  value={line.quantity}
                  onChange={(e) => setLine(i, { quantity: e.target.value })}
                  required
                />
                <Input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder={sa.unitPrice}
                  value={line.price}
                  onChange={(e) => setLine(i, { price: e.target.value })}
                  required
                />
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setLines((r) => [...r, { productId: "", quantity: "1", price: "" }])}
            >
              {sa.addLine}
            </Button>
            {err && <p className="text-sm text-red-600">{err}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? sa.processing : sa.completeSale}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
