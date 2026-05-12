import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  const { id } = await params;

  const sale = await prisma.sale.findUnique({
    where: { id },
    include: {
      items: {
        include: { product: { select: { name: true, productCode: true } } },
      },
    },
  });

  if (!sale) return NextResponse.json({ error: "Not found" }, { status: 404 });

  return NextResponse.json({
    ...sale,
    totalAmount: Number(sale.totalAmount),
    items: sale.items.map((i) => ({
      ...i,
      price: Number(i.price),
      subtotal: Number(i.subtotal),
    })),
  });
}
