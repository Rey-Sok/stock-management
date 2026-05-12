import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canCreatePurchaseOrSale } from "@/lib/permissions";
import { purchaseCreateSchema } from "@/validations/schemas";
import { createPurchaseWithStock } from "@/services/purchase.service";

export async function GET(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;

  const items = await prisma.purchase.findMany({
    orderBy: { purchaseDate: "desc" },
    take: 100,
    include: {
      supplier: { select: { id: true, name: true, companyName: true } },
      items: {
        include: { product: { select: { id: true, name: true, productCode: true } } },
      },
    },
  });

  return NextResponse.json({
    items: items.map((p) => ({
      ...p,
      totalAmount: Number(p.totalAmount),
      items: p.items.map((i) => ({
        ...i,
        costPrice: Number(i.costPrice),
        subtotal: Number(i.subtotal),
      })),
    })),
  });
}

export async function POST(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canCreatePurchaseOrSale(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = purchaseCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const purchase = await createPurchaseWithStock(parsed.data, auth.user.id);
    return NextResponse.json({
      ...purchase,
      totalAmount: Number(purchase.totalAmount),
    });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Purchase failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
