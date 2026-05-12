"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { km } from "@/lib/km-ui";

type Movement = {
  id: string;
  type: string;
  quantity: number;
  referenceType: string;
  referenceId: string | null;
  note: string | null;
  createdAt: string;
  product: { name: string; productCode: string };
};

function canAdjust(role: string | undefined) {
  return role === "ADMIN" || role === "MANAGER";
}

const inv = km.inventory;
const c = km.common;

export default function InventoryPage() {
  const { data: session } = useSession();
  const adjust = canAdjust(session?.user?.role);
  const [items, setItems] = useState<Movement[]>([]);
  const [filterProductId, setFilterProductId] = useState("");
  const [adjProductId, setAdjProductId] = useState("");
  const [delta, setDelta] = useState("");
  const [note, setNote] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const q = filterProductId
      ? `?productId=${encodeURIComponent(filterProductId)}`
      : "";
    fetch(`/api/stock-movements${q}`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => setItems(data.items ?? []));
  }, [filterProductId]);

  async function submitAdjust(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    const res = await fetch("/api/inventory/adjust", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: adjProductId,
        quantityDelta: Number(delta),
        note: note || null,
      }),
    });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) {
      setMsg(typeof j.error === "string" ? j.error : inv.adjustFailed);
      return;
    }
    setDelta("");
    setNote("");
    const q = filterProductId
      ? `?productId=${encodeURIComponent(filterProductId)}`
      : "";
    const res2 = await fetch(`/api/stock-movements${q}`, { credentials: "include" });
    const data = await res2.json();
    setItems(data.items ?? []);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{inv.title}</h1>
        <p className="text-sm text-zinc-500">{inv.subtitle}</p>
      </div>

      {adjust && (
        <Card>
          <CardHeader>
            <CardTitle>{inv.manualAdjustment}</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submitAdjust} className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-2 sm:col-span-2">
                <Label>{inv.productId}</Label>
                <Input value={adjProductId} onChange={(e) => setAdjProductId(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>{inv.quantityDelta}</Label>
                <Input type="number" value={delta} onChange={(e) => setDelta(e.target.value)} required />
              </div>
              <div className="space-y-2">
                <Label>{c.note}</Label>
                <Input value={note} onChange={(e) => setNote(e.target.value)} />
              </div>
              <Button type="submit">{inv.apply}</Button>
              {msg && <p className="text-sm text-red-600 sm:col-span-2">{msg}</p>}
            </form>
          </CardContent>
        </Card>
      )}

      <div className="flex max-w-md flex-col gap-2">
        <Label>{inv.filterByProduct}</Label>
        <Input
          placeholder={inv.filterPlaceholder}
          value={filterProductId}
          onChange={(e) => setFilterProductId(e.target.value)}
        />
      </div>

      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-zinc-100 dark:bg-zinc-900">
            <tr>
              <th className="p-3">{c.when}</th>
              <th className="p-3">{c.product}</th>
              <th className="p-3">{c.type}</th>
              <th className="p-3 text-right">{c.qty}</th>
              <th className="p-3">{c.reference}</th>
              <th className="p-3">{c.note}</th>
            </tr>
          </thead>
          <tbody>
            {items.map((m) => (
              <tr key={m.id} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="p-3 whitespace-nowrap text-zinc-600 dark:text-zinc-400">
                  {new Date(m.createdAt).toLocaleString()}
                </td>
                <td className="p-3">
                  <div className="font-medium">{m.product.name}</div>
                  <div className="text-xs text-zinc-500">{m.product.productCode}</div>
                </td>
                <td className="p-3">{m.type}</td>
                <td className="p-3 text-right">
                  {m.type === "IN" ? "+" : "−"}
                  {m.quantity}
                </td>
                <td className="p-3 text-xs">
                  {m.referenceType}
                  {m.referenceId ? ` · ${m.referenceId.slice(0, 8)}…` : ""}
                </td>
                <td className="p-3 text-xs text-zinc-600">{m.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
