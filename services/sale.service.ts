import { prisma } from "@/lib/prisma";
import type { saleCreateSchema } from "@/validations/schemas";
import type { z } from "zod";
import { format } from "date-fns";

export type SaleCreateInput = z.infer<typeof saleCreateSchema>;

function nextInvoiceNumber(): string {
  const stamp = format(new Date(), "yyyyMMddHHmmss");
  const rand = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `INV-${stamp}-${rand}`;
}

export async function createSaleWithStock(
  input: SaleCreateInput,
  createdById: string | null
) {
  return prisma.$transaction(async (tx) => {
    for (const item of input.items) {
      const product = await tx.product.findUnique({
        where: { id: item.productId },
      });
      if (!product) {
        throw new Error(`Product not found: ${item.productId}`);
      }
      if (product.quantity < item.quantity) {
        throw new Error(
          `Insufficient stock for "${product.name}" (have ${product.quantity}, need ${item.quantity})`
        );
      }
    }

    let total = 0;
    const creates = input.items.map((item) => {
      const sub = item.price * item.quantity;
      total += sub;
      return {
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        subtotal: sub,
      };
    });

    const sale = await tx.sale.create({
      data: {
        invoiceNumber: nextInvoiceNumber(),
        totalAmount: total,
        createdById,
        items: { create: creates },
      },
      include: { items: true },
    });

    for (const line of sale.items) {
      await tx.product.update({
        where: { id: line.productId },
        data: { quantity: { decrement: line.quantity } },
      });

      await tx.stockMovement.create({
        data: {
          productId: line.productId,
          type: "OUT",
          quantity: line.quantity,
          referenceType: "SALE",
          referenceId: sale.id,
        },
      });
    }

    return sale;
  });
}
