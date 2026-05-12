import { NextResponse } from "next/server";
import { requireJsonAuth } from "@/lib/api-auth";
import { getDashboardCharts } from "@/services/dashboard.service";

export async function GET(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;

  const charts = await getDashboardCharts();
  return NextResponse.json(charts);
}
