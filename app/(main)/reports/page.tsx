"use client";

import { useCallback, useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { jsPDF } from "jspdf";
import ExcelJS from "exceljs";
import { km } from "@/lib/km-ui";

type Kind = "sales" | "purchases" | "inventory" | "profit";

function canProfit(role: string | undefined) {
  return role === "ADMIN" || role === "MANAGER";
}

function flattenRows(kind: Kind, rows: Record<string, unknown>[]): Record<string, unknown>[] {
  if (kind !== "sales" && kind !== "purchases") return rows;
  return rows.flatMap((r) => {
    const items = r.items;
    if (!Array.isArray(items) || items.length === 0) return [r];
    return items.map((it) => {
      const line = it as Record<string, unknown>;
      const merged: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(r)) {
        if (k !== "items") merged[k] = v;
      }
      for (const [k, v] of Object.entries(line)) {
        merged[k] = v;
      }
      return merged;
    });
  });
}

async function downloadExcel(filename: string, sheetName: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet(sheetName);
  ws.addRow(headers);
  for (const r of rows)
    ws.addRow(
      headers.map((h) => {
        const v = r[h];
        if (v !== null && typeof v === "object") return JSON.stringify(v);
        return v ?? "";
      })
    );
  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function downloadPdf(title: string, rows: Record<string, unknown>[]) {
  const doc = new jsPDF();
  doc.setFontSize(14);
  doc.text(title, 14, 16);
  let y = 26;
  doc.setFontSize(8);
  for (const r of rows) {
    const line = JSON.stringify(r);
    const parts = doc.splitTextToSize(line, 186);
    for (const p of parts) {
      if (y > 285) {
        doc.addPage();
        y = 14;
      }
      doc.text(p, 10, y);
      y += 4;
    }
    y += 2;
  }
  doc.save(`${title.replace(/\s+/g, "_")}.pdf`);
}

const sheetLabel: Record<Kind, string> = {
  sales: km.reports.optSales,
  purchases: km.reports.optPurchases,
  inventory: km.reports.optInventory,
  profit: km.reports.optProfit,
};

export default function ReportsPage() {
  const { data: session, status } = useSession();
  const role = session?.user?.role;
  const [kind, setKind] = useState<Kind>("sales");
  const [period, setPeriod] = useState("monthly");
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(false);
  const R = km.reports;
  const c = km.common;

  const load = useCallback(async () => {
    if (kind === "profit" && !canProfit(role)) return;
    setLoading(true);
    const res = await fetch(
      `/api/reports?kind=${encodeURIComponent(kind)}&period=${encodeURIComponent(period)}`,
      { credentials: "include" }
    );
    const data = await res.json();
    setRows((data.rows as Record<string, unknown>[]) ?? []);
    setLoading(false);
  }, [kind, period, role]);

  useEffect(() => {
    if (status !== "authenticated") return;
    if (role === "STAFF") return;
    load();
  }, [load, status, role]);

  if (status === "loading") return <p className="text-zinc-500">{c.loading}</p>;

  if (role === "STAFF") {
    return <p className="text-zinc-600">{R.staffOnly}</p>;
  }

  const exportRows = flattenRows(kind, rows);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{R.title}</h1>
        <p className="text-sm text-zinc-500">{R.subtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{R.filters}</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-4">
          <div className="space-y-2">
            <Label>{R.report}</Label>
            <select
              className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
              value={kind}
              onChange={(e) => setKind(e.target.value as Kind)}
            >
              <option value="sales">{R.optSales}</option>
              <option value="purchases">{R.optPurchases}</option>
              <option value="inventory">{R.optInventory}</option>
              {canProfit(role) && <option value="profit">{R.optProfit}</option>}
            </select>
          </div>
          <div className="space-y-2">
            <Label>{R.period}</Label>
            <select
              className="h-9 rounded-md border border-zinc-300 bg-white px-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
              value={period}
              onChange={(e) => setPeriod(e.target.value)}
            >
              <option value="daily">{R.periodToday}</option>
              <option value="weekly">{R.periodWeek}</option>
              <option value="monthly">{R.periodMonth}</option>
              <option value="yearly">{R.periodYear}</option>
            </select>
          </div>
          <div className="flex items-end gap-2">
            <Button type="button" variant="outline" onClick={() => load()} disabled={loading}>
              {R.refresh}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => downloadPdf(`${kind}-${period}`, exportRows)}
          disabled={!exportRows.length}
        >
          {R.downloadPdf}
        </Button>
        <Button
          type="button"
          variant="outline"
          onClick={() =>
            downloadExcel(`${kind}-${period}.xlsx`, sheetLabel[kind], exportRows)
          }
          disabled={!exportRows.length}
        >
          {R.downloadExcel}
        </Button>
      </div>

      <p className="text-sm text-zinc-500">
        {loading ? R.loadingData : R.rowSummary(exportRows.length)}
      </p>
    </div>
  );
}
