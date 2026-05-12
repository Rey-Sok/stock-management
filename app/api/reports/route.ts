import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canViewReports } from "@/lib/permissions";
import { subDays, startOfDay, startOfMonth, startOfYear } from "date-fns";

function rangeStart(period: string): Date {
  const now = new Date();
  switch (period) {
    case "daily":
      return startOfDay(now);
    case "weekly":
      return subDays(startOfDay(now), 7);
    case "monthly":
      return startOfMonth(now);
    case "yearly":
      return startOfYear(now);
    default:
      return subDays(now, 30);
  }
}

export async function GET(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;

  const { searchParams } = new URL(req.url);
  const kind = searchParams.get("kind") ?? "sales";
  const period = searchParams.get("period") ?? "monthly";

  const from = rangeStart(period);

  if (kind === "sales") {
    const sales = await prisma.sale.findMany({
      where: { saleDate: { gte: from } },
      orderBy: { saleDate: "desc" },
      include: {
        items: {
          include: { product: { select: { name: true, productCode: true } } },
        },
      },
    });
    return NextResponse.json({
      kind,
      period,
      rows: sales.map((s) => ({
        id: s.id,
        invoiceNumber: s.invoiceNumber,
        saleDate: s.saleDate,
        totalAmount: Number(s.totalAmount),
        items: s.items.map((i) => ({
          product: i.product.name,
          productCode: i.product.productCode,
          quantity: i.quantity,
          price: Number(i.price),
          subtotal: Number(i.subtotal),
        })),
      })),
    });
  }

  if (kind === "purchases") {
    const purchases = await prisma.purchase.findMany({
      where: { purchaseDate: { gte: from } },
      orderBy: { purchaseDate: "desc" },
      include: {
        supplier: { select: { name: true, companyName: true } },
        items: {
          include: { product: { select: { name: true, productCode: true } } },
        },
      },
    });
    return NextResponse.json({
      kind,
      period,
      rows: purchases.map((p) => ({
        id: p.id,
        purchaseDate: p.purchaseDate,
        totalAmount: Number(p.totalAmount),
        supplier: p.supplier.name,
        items: p.items.map((i) => ({
          product: i.product.name,
          quantity: i.quantity,
          costPrice: Number(i.costPrice),
          subtotal: Number(i.subtotal),
        })),
      })),
    });
  }

  if (kind === "inventory") {
    const products = await prisma.product.findMany({
      orderBy: { name: "asc" },
      include: { category: true, supplier: true },
    });
    return NextResponse.json({
      kind,
      period,
      rows: products.map((p) => ({
        productCode: p.productCode,
        name: p.name,
        quantity: p.quantity,
        price: Number(p.price),
        costPrice: Number(p.costPrice),
        category: p.category.name,
        supplier: p.supplier.name,
      })),
    });
  }

  if (kind === "profit") {
    if (!canViewReports(auth.user.role)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const items = await prisma.saleItem.findMany({
      where: { sale: { saleDate: { gte: from } } },
      include: {
        product: { select: { name: true, productCode: true, costPrice: true } },
        sale: { select: { saleDate: true, invoiceNumber: true } },
      },
    });

    const rows = items.map((i) => {
      const revenue = Number(i.subtotal);
      const costBasis = Number(i.product.costPrice) * i.quantity;
      return {
        invoiceNumber: i.sale.invoiceNumber,
        saleDate: i.sale.saleDate,
        product: i.product.name,
        productCode: i.product.productCode,
        quantity: i.quantity,
        revenue,
        costBasis,
        profit: revenue - costBasis,
      };
    });

    return NextResponse.json({ kind, period, rows });
  }

  return NextResponse.json({ error: "Unknown kind" }, { status: 400 });
}
