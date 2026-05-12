import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canManageCatalog } from "@/lib/permissions";
import { productCreateSchema } from "@/validations/schemas";

export async function GET(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const categoryIdRaw = searchParams.get("categoryId");
  const categoryId =
    categoryIdRaw && categoryIdRaw.length > 0 ? categoryIdRaw : undefined;
  const page = Math.max(1, Number(searchParams.get("page") ?? "1"));
  const pageSize = Math.min(100, Math.max(1, Number(searchParams.get("pageSize") ?? "20")));
  const skip = (page - 1) * pageSize;

  const sortByRaw = searchParams.get("sortBy") ?? "createdAt";
  const sortOrder = searchParams.get("sortOrder") === "asc" ? "asc" : "desc";
  const allowedSort = new Set([
    "createdAt",
    "name",
    "productCode",
    "price",
    "quantity",
    "costPrice",
    "category",
    "supplier",
  ]);
  const sortField = allowedSort.has(sortByRaw) ? sortByRaw : "createdAt";

  function orderBy():
    | Record<string, "asc" | "desc">
    | { category: { name: "asc" | "desc" } }
    | { supplier: { name: "asc" | "desc" } } {
    if (sortField === "category") return { category: { name: sortOrder } };
    if (sortField === "supplier") return { supplier: { name: sortOrder } };
    return { [sortField]: sortOrder } as Record<string, "asc" | "desc">;
  }

  const where = {
    AND: [
      q
        ? {
            OR: [
              { name: { contains: q, mode: "insensitive" as const } },
              { productCode: { contains: q, mode: "insensitive" as const } },
            ],
          }
        : {},
      categoryId ? { categoryId } : {},
    ],
  };

  const [items, total] = await Promise.all([
    prisma.product.findMany({
      where,
      skip,
      take: pageSize,
      orderBy: orderBy(),
      include: {
        category: { select: { id: true, name: true } },
        supplier: { select: { id: true, name: true } },
      },
    }),
    prisma.product.count({ where }),
  ]);

  return NextResponse.json({
    items: items.map((p) => ({
      ...p,
      price: Number(p.price),
      costPrice: Number(p.costPrice),
    })),
    total,
    page,
    pageSize,
    sortBy: sortField,
    sortOrder,
  });
}

export async function POST(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageCatalog(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = productCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const data = parsed.data;
  try {
    const product = await prisma.product.create({
      data: {
        productCode: data.productCode.trim(),
        name: data.name.trim(),
        description: data.description ?? null,
        price: data.price,
        costPrice: data.costPrice,
        quantity: data.quantity ?? 0,
        categoryId: data.categoryId,
        supplierId: data.supplierId,
        barcode: data.barcode?.trim() || null,
        image: data.image?.trim() || null,
      },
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
  } catch (e: unknown) {
    const msg = e instanceof Error ? e.message : "Create failed";
    if (msg.includes("Unique")) {
      return NextResponse.json({ error: "Product code already exists" }, { status: 409 });
    }
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
