"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { km } from "@/lib/km-ui";

type Opt = { id: string; name: string; productCode: string; costPrice: number };
type Supplier = { id: string; name: string };

type Line = { productId: string; quantity: string; costPrice: string };

const pu = km.purchases;
const c = km.common;

export default function NewPurchasePage() {
  const router = useRouter();
  const [suppliers, setSuppliers] = useState<Supplier[]>([]);
  const [products, setProducts] = useState<Opt[]>([]);
  const [supplierId, setSupplierId] = useState("");
  const [lines, setLines] = useState<Line[]>([
    { productId: "", quantity: "1", costPrice: "" },
  ]);
  const [err, setErr] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    Promise.all([
      fetch("/api/suppliers", { credentials: "include" }).then((r) => r.json()),
      fetch("/api/products?pageSize=200", { credentials: "include" }).then((r) => r.json()),
    ]).then(([s, p]) => {
      setSuppliers(s.items ?? []);
      setProducts(
        (p.items ?? []).map((x: { id: string; name: string; productCode: string; costPrice: number }) => ({
          id: x.id,
          name: x.name,
          productCode: x.productCode,
          costPrice: x.costPrice,
        }))
      );
    });
  }, []);

  function setLine(i: number, patch: Partial<Line>) {
    setLines((rows) => rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  }

  function onProductPick(i: number, productId: string) {
    const pr = products.find((p) => p.id === productId);
    setLine(i, {
      productId,
      costPrice: pr ? String(pr.costPrice) : "",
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
        costPrice: Number(l.costPrice),
      }));
    const res = await fetch("/api/purchases", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ supplierId, items }),
    });
    setLoading(false);
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(typeof j.error === "string" ? j.error : pu.failedGeneric);
      return;
    }
    router.push("/purchases");
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{pu.newTitle}</h1>
        <Link href="/purchases" className="text-sm font-medium text-blue-600 hover:underline">
          {pu.back}
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{pu.order}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>{pu.supplier}</Label>
              <select
                className="h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                required
              >
                <option value="">{pu.selectSupplier}</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-3">
              <Label>{pu.lines}</Label>
              {lines.map((line, i) => (
                <div key={i} className="grid gap-2 rounded-md border border-zinc-200 p-3 sm:grid-cols-4 dark:border-zinc-800">
                  <select
                    className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm sm:col-span-2 dark:border-zinc-600 dark:bg-zinc-950"
                    value={line.productId}
                    onChange={(e) => onProductPick(i, e.target.value)}
                    required
                  >
                    <option value="">{pu.selectProduct}</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.productCode} — {p.name}
                      </option>
                    ))}
                  </select>
                  <Input
                    type="number"
                    min="1"
                    placeholder={pu.qty}
                    value={line.quantity}
                    onChange={(e) => setLine(i, { quantity: e.target.value })}
                    required
                  />
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    placeholder={pu.unitCost}
                    value={line.costPrice}
                    onChange={(e) => setLine(i, { costPrice: e.target.value })}
                    required
                  />
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLines((r) => [...r, { productId: "", quantity: "1", costPrice: "" }])}
              >
                {pu.addLine}
              </Button>
            </div>

            {err && <p className="text-sm text-red-600">{err}</p>}
            <Button type="submit" disabled={loading}>
              {loading ? pu.saving : pu.receiveStock}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
