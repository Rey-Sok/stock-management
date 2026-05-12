"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  BarChart,
  Bar,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatMoney } from "@/lib/format-currency";
import { km } from "@/lib/km-ui";
import Link from "next/link";

type Summary = {
  productCount: number;
  categoryCount: number;
  supplierCount: number;
  totalPurchases: number;
  totalSales: number;
  todayRevenue: number;
  monthlyRevenue: number;
  lowStockProducts: {
    id: string;
    name: string;
    productCode: string;
    quantity: number;
  }[];
};

type Charts = {
  purchaseSeries: { date: string; total: number }[];
  saleSeries: { date: string; total: number }[];
  topSelling: { productId: string; name: string; quantity: number }[];
};

export default function DashboardPage() {
  const [summary, setSummary] = useState<Summary | null>(null);
  const [charts, setCharts] = useState<Charts | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const d = km.dashboard;

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [s, c] = await Promise.all([
          fetch("/api/dashboard/summary", { credentials: "include" }).then((r) => {
            if (!r.ok) throw new Error(d.loadSummaryFail);
            return r.json() as Promise<Summary>;
          }),
          fetch("/api/dashboard/charts", { credentials: "include" }).then((r) => {
            if (!r.ok) throw new Error(d.loadChartsFail);
            return r.json() as Promise<Charts>;
          }),
        ]);
        if (!cancelled) {
          setSummary(s);
          setCharts(c);
        }
      } catch (e) {
        if (!cancelled) setErr(e instanceof Error ? e.message : km.common.error);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const merged = useMemo(() => {
    if (!charts) return [];
    const dates = new Set<string>();
    charts.purchaseSeries.forEach((p) => dates.add(p.date));
    charts.saleSeries.forEach((s) => dates.add(s.date));
    const pmap = new Map(charts.purchaseSeries.map((p) => [p.date, p.total]));
    const smap = new Map(charts.saleSeries.map((s) => [s.date, s.total]));
    return [...dates].sort().map((date) => ({
      date,
      purchases: pmap.get(date) ?? 0,
      sales: smap.get(date) ?? 0,
    }));
  }, [charts]);

  if (err) {
    return <p className="text-red-600">{err}</p>;
  }

  if (!summary || !charts) {
    return <p className="text-zinc-500">{d.loading}</p>;
  }

  const statCards = [
    { label: d.statProducts, value: summary.productCount },
    { label: d.statCategories, value: summary.categoryCount },
    { label: d.statSuppliers, value: summary.supplierCount },
    { label: d.statPurchasesTotal, value: formatMoney(summary.totalPurchases) },
    { label: d.statSalesTotal, value: formatMoney(summary.totalSales) },
    { label: d.statTodayRevenue, value: formatMoney(summary.todayRevenue) },
    { label: d.statMonthRevenue, value: formatMoney(summary.monthlyRevenue) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{d.title}</h1>
        <p className="text-sm text-zinc-500">{d.subtitle}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.label}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-zinc-500">{s.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{s.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="min-h-[320px]">
          <CardHeader>
            <CardTitle>{d.chartSalesVsPurchases}</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={merged}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip formatter={(v) => formatMoney(Number(v ?? 0))} />
                <Legend />
                <Line type="monotone" dataKey="sales" name={d.legendSales} stroke="#2563eb" dot={false} />
                <Line
                  type="monotone"
                  dataKey="purchases"
                  name={d.legendPurchases}
                  stroke="#16a34a"
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card className="min-h-[320px]">
          <CardHeader>
            <CardTitle>{d.topSelling}</CardTitle>
          </CardHeader>
          <CardContent className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts.topSelling}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-zinc-200 dark:stroke-zinc-800" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-20} textAnchor="end" height={70} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="quantity" name={d.unitsSold} fill="#7c3aed" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>{d.lowStockTitle}</CardTitle>
          <Link
            href="/products"
            className="inline-flex h-8 items-center justify-center rounded-md border border-zinc-300 bg-transparent px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-50 dark:hover:bg-zinc-900"
          >
            {d.viewProducts}
          </Link>
        </CardHeader>
        <CardContent>
          {summary.lowStockProducts.length === 0 ? (
            <p className="text-sm text-zinc-500">{d.noLowStock}</p>
          ) : (
            <ul className="divide-y divide-zinc-200 dark:divide-zinc-800">
              {summary.lowStockProducts.map((p) => (
                <li key={p.id} className="flex justify-between py-2 text-sm">
                  <span>
                    {p.name}{" "}
                    <span className="text-zinc-500">({p.productCode})</span>
                  </span>
                  <span className={p.quantity === 0 ? "font-semibold text-red-600" : "text-amber-600"}>
                    {p.quantity}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
