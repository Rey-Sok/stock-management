import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canManageCatalog } from "@/lib/permissions";
import { categorySchema } from "@/validations/schemas";

type Params = { params: Promise<{ id: string }> };

export async function GET(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  const { id } = await params;

  const c = await prisma.category.findUnique({ where: { id } });
  if (!c) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(c);
}

export async function PUT(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageCatalog(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = categorySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  try {
    const c = await prisma.category.update({
      where: { id },
      data: {
        name: parsed.data.name.trim(),
        description: parsed.data.description?.trim() || null,
      },
    });
    return NextResponse.json(c);
  } catch {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
}

export async function DELETE(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageCatalog(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  try {
    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Cannot delete category with products" },
      { status: 400 }
    );
  }
}
