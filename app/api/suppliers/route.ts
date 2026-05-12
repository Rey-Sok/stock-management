import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canManageCatalog } from "@/lib/permissions";
import { supplierSchema } from "@/validations/schemas";

export async function GET(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;

  const items = await prisma.supplier.findMany({ orderBy: { name: "asc" } });
  return NextResponse.json({ items });
}

export async function POST(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageCatalog(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = supplierSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const s = await prisma.supplier.create({
    data: {
      name: d.name.trim(),
      companyName: d.companyName?.trim() || null,
      phone: d.phone?.trim() || null,
      email: d.email?.trim() || null,
      address: d.address?.trim() || null,
    },
  });
  return NextResponse.json(s);
}
