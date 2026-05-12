import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canManageUsers } from "@/lib/permissions";
import { normalizeStaffAllowedPaths } from "@/lib/staff-module-paths";

const patchStaffPathsSchema = z.object({
  staffAllowedPaths: z.array(z.string()),
});

type Params = { params: Promise<{ id: string }> };

export async function PATCH(req: Request, { params }: Params) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageUsers(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json().catch(() => null);
  const parsed = patchStaffPathsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const target = await prisma.user.findUnique({ where: { id }, select: { id: true, role: true } });
  if (!target) return NextResponse.json({ error: "Not found" }, { status: 404 });
  if (target.role !== "STAFF") {
    return NextResponse.json(
      { error: "Page access can only be set for Staff accounts" },
      { status: 400 }
    );
  }

  const paths = normalizeStaffAllowedPaths(parsed.data.staffAllowedPaths);
  await prisma.user.update({
    where: { id },
    data: { staffAllowedPaths: paths },
  });

  return NextResponse.json({ ok: true, staffAllowedPaths: paths });
}
