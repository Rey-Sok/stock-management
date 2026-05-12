import { NextResponse } from "next/server";
import type { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canManageCatalog } from "@/lib/permissions";
import { productUpdateSchema } from "@/validations/schemas";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  const { id } = await params;

  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: true,
      supplier: true,
    },
  });
  if (!product) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    ...product,
    price: Number(product.price),
    costPrice: Number(product.costPrice),
  });
}

export async function PUT(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageCatalog(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = productUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const d = parsed.data;
  const data: Prisma.ProductUncheckedUpdateInput = {};
  if (d.productCode !== undefined) data.productCode = d.productCode.trim();
  if (d.name !== undefined) data.name = d.name.trim();
  if (d.description !== undefined) data.description = d.description?.trim() ?? null;
  if (d.price !== undefined) data.price = d.price;
  if (d.costPrice !== undefined) data.costPrice = d.costPrice;
  if (d.quantity !== undefined) data.quantity = d.quantity;
  if (d.categoryId !== undefined) data.categoryId = d.categoryId;
  if (d.supplierId !== undefined) data.supplierId = d.supplierId;
  if (d.barcode !== undefined) data.barcode = d.barcode?.trim() || null;
  if (d.image !== undefined) data.image = d.image?.trim() || null;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "No fields to update" }, { status: 400 });
  }

  try {
    const product = await prisma.product.update({
      where: { id },
      data,
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
    });
    return NextResponse.json({
      ...product,
      price: Number(product.price),
      costPrice: Number(product.costPrice),
    });
  } catch {
    return NextResponse.json({ error: "Not found or conflict" }, { status: 404 });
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
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete product referenced by purchases or sales" },
      { status: 400 }
    );
  }
}
