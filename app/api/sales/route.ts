import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canCreatePurchaseOrSale } from "@/lib/permissions";
import { saleCreateSchema } from "@/validations/schemas";
import { createSaleWithStock } from "@/services/sale.service";

export async function GET(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;

  const items = await prisma.sale.findMany({
    orderBy: { saleDate: "desc" },
    take: 100,
    include: {
      items: {
        include: { product: { select: { id: true, name: true, productCode: true } } },
      },
    },
  });

  return NextResponse.json({
    items: items.map((s) => ({
      ...s,
      totalAmount: Number(s.totalAmount),
      items: s.items.map((i) => ({
        ...i,
        price: Number(i.price),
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
  const parsed = saleCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const sale = await createSaleWithStock(parsed.data, auth.user.id);
    return NextResponse.json({
      ...sale,
      totalAmount: Number(sale.totalAmount),
    });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Sale failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
