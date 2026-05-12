import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  const { id } = await params;

  const purchase = await prisma.purchase.findUnique({
    where: { id },
    include: {
      supplier: true,
      createdBy: { select: { id: true, name: true, email: true } },
      items: {
        include: {
          product: { select: { id: true, name: true, productCode: true } },
        },
      },
    },
  });

  if (!purchase) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    ...purchase,
    totalAmount: Number(purchase.totalAmount),
    items: purchase.items.map((i) => ({
      ...i,
      costPrice: Number(i.costPrice),
      subtotal: Number(i.subtotal),
    })),
  });
}
