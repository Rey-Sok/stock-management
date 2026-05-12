import { NextResponse } from "next/server";
import { requireJsonAuth } from "@/lib/api-auth";
import { getDashboardSummary } from "@/services/dashboard.service";

export async function GET(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;

  const summary = await getDashboardSummary();

  return NextResponse.json({
    ...summary,
    totalPurchases: summary.totalPurchases != null ? Number(summary.totalPurchases) : 0,
    totalSales: summary.totalSales != null ? Number(summary.totalSales) : 0,
    todayRevenue: summary.todayRevenue != null ? Number(summary.todayRevenue) : 0,
    monthlyRevenue: summary.monthlyRevenue != null ? Number(summary.monthlyRevenue) : 0,
  });
}
