import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canManageCatalog } from "@/lib/permissions";
import { supplierSchema } from "@/validations/schemas";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  const { id } = await params;

  const s = await prisma.supplier.findUnique({ where: { id } });
  if (!s) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(s);
}

export async function PUT(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageCatalog(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = supplierSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  try {
    const s = await prisma.supplier.update({
      where: { id },
      data: {
        name: d.name.trim(),
        companyName: d.companyName?.trim() || null,
        phone: d.phone?.trim() || null,
        email: d.email?.trim() || null,
        address: d.address?.trim() || null,
      },
    });
    return NextResponse.json(s);
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function DELETE(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageCatalog(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  try {
    await prisma.supplier.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete supplier with products or purchases" },
      { status: 400 }
    );
  }
}
