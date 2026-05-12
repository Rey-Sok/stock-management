import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canAdjustStock } from "@/lib/permissions";
import { stockAdjustSchema } from "@/validations/schemas";

export async function POST(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canAdjustStock(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = stockAdjustSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { productId, quantityDelta, note } = parsed.data;
  if (quantityDelta === 0) {
    return NextResponse.json({ error: "quantityDelta cannot be 0" }, { status: 400 });
  }

  try {
    await prisma.$transaction(async (tx) => {
      const product = await tx.product.findUnique({ where: { id: productId } });
      if (!product) throw new Error("Product not found");

      const nextQty = product.quantity + quantityDelta;
      if (nextQty < 0) {
        throw new Error("Adjustment would make quantity negative");
      }

      await tx.product.update({
        where: { id: productId },
        data: { quantity: nextQty },
      });

      await tx.stockMovement.create({
        data: {
          productId,
          type: quantityDelta > 0 ? "IN" : "OUT",
          quantity: Math.abs(quantityDelta),
          referenceType: "ADJUSTMENT",
          referenceId: null,
          note: note?.trim() || null,
        },
      });
    });

    return NextResponse.json({ ok: true });
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Adjustment failed";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
