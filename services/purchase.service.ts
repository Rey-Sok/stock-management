import { prisma } from "@/lib/prisma";
import type { purchaseCreateSchema } from "@/validations/schemas";
import type { z } from "zod";

export type PurchaseCreateInput = z.infer<typeof purchaseCreateSchema>;

export async function createPurchaseWithStock(
  input: PurchaseCreateInput,
  createdById: string | null
) {
  return prisma.$transaction(async (tx) => {
    let total = 0;
    const creates = input.items.map((item) => {
      const sub = item.costPrice * item.quantity;
      total += sub;
      return {
        productId: item.productId,
        quantity: item.quantity,
        costPrice: item.costPrice,
        subtotal: sub,
      };
    });

    const purchase = await tx.purchase.create({
      data: {
        supplierId: input.supplierId,
        totalAmount: total,
        createdById,
        items: { create: creates },
      },
      include: { items: true },
    });

    for (const line of purchase.items) {
      await tx.product.update({
        where: { id: line.productId },
        data: { quantity: { increment: line.quantity } },
      });

      await tx.stockMovement.create({
        data: {
          productId: line.productId,
          type: "IN",
          quantity: line.quantity,
          referenceType: "PURCHASE",
          referenceId: purchase.id,
        },
      });
    }

    return purchase;
  });
}
