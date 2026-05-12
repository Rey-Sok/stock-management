import { prisma } from "@/lib/prisma";

export async function getDashboardSummary() {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [
    productCount,
    categoryCount,
    supplierCount,
    purchaseAgg,
    saleAgg,
    todaySales,
    monthSales,
    lowStock,
  ] = await Promise.all([
    prisma.product.count(),
    prisma.category.count(),
    prisma.supplier.count(),
    prisma.purchase.aggregate({ _sum: { totalAmount: true } }),
    prisma.sale.aggregate({ _sum: { totalAmount: true } }),
    prisma.sale.aggregate({
      where: { saleDate: { gte: startOfDay } },
      _sum: { totalAmount: true },
    }),
    prisma.sale.aggregate({
      where: { saleDate: { gte: startOfMonth } },
      _sum: { totalAmount: true },
    }),
    prisma.product.findMany({
      where: { quantity: { lt: 5 } },
      orderBy: { quantity: "asc" },
      take: 10,
      select: {
        id: true,
        name: true,
        productCode: true,
        quantity: true,
      },
    }),
  ]);

  return {
    productCount,
    categoryCount,
    supplierCount,
    totalPurchases: purchaseAgg._sum.totalAmount,
    totalSales: saleAgg._sum.totalAmount,
    todayRevenue: todaySales._sum.totalAmount,
    monthlyRevenue: monthSales._sum.totalAmount,
    lowStockProducts: lowStock,
  };
}

export async function getDashboardCharts() {
  const since = new Date();
  since.setDate(since.getDate() - 30);

  const [purchases, sales] = await Promise.all([
    prisma.purchase.findMany({
      where: { purchaseDate: { gte: since } },
      select: { purchaseDate: true, totalAmount: true },
    }),
    prisma.sale.findMany({
      where: { saleDate: { gte: since } },
      select: { saleDate: true, totalAmount: true },
    }),
  ]);

  const byDay = (rows: { date: Date; amount: number }[]) => {
    const map = new Map<string, number>();
    for (const r of rows) {
      const key = r.date.toISOString().slice(0, 10);
      map.set(key, (map.get(key) ?? 0) + r.amount);
    }
    return [...map.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({ date, total }));
  };

  const purchaseSeries = byDay(
    purchases.map((p) => ({
      date: p.purchaseDate,
      amount: Number(p.totalAmount),
    }))
  );

  const saleSeries = byDay(
    sales.map((s) => ({
      date: s.saleDate,
      amount: Number(s.totalAmount),
    }))
  );

  const topProducts = await prisma.saleItem.groupBy({
    by: ["productId"],
    _sum: { quantity: true },
    orderBy: { _sum: { quantity: "desc" } },
    take: 5,
  });

  const ids = topProducts.map((t) => t.productId);
  const products = await prisma.product.findMany({
    where: { id: { in: ids } },
    select: { id: true, name: true },
  });
  const nameById = new Map(products.map((p) => [p.id, p.name]));

  const topSelling = topProducts.map((t) => ({
    productId: t.productId,
    name: nameById.get(t.productId) ?? t.productId,
    quantity: t._sum.quantity ?? 0,
  }));

  return { purchaseSeries, saleSeries, topSelling };
}
