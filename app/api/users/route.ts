import { NextResponse } from "next/server";
import { hash } from "bcryptjs";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireJsonAuth } from "@/lib/api-auth";
import { canManageUsers } from "@/lib/permissions";
import { normalizeStaffAllowedPaths } from "@/lib/staff-module-paths";

const adminCreateUserSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(6).max(100),
  role: z.enum(["ADMIN", "STAFF", "MANAGER"]),
  staffAllowedPaths: z.array(z.string()).optional(),
});

export async function GET(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageUsers(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      createdAt: true,
      staffAllowedPaths: true,
    },
  });
  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const auth = await requireJsonAuth(req);
  if (!auth.ok) return auth.res;
  if (!canManageUsers(auth.user.role)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => null);
  const parsed = adminCreateUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const email = parsed.data.email.trim().toLowerCase();
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    return NextResponse.json({ error: "Email already exists" }, { status: 409 });
  }

  const password = await hash(parsed.data.password, 10);
  const staffPaths =
    parsed.data.role === "STAFF"
      ? normalizeStaffAllowedPaths(parsed.data.staffAllowedPaths ?? [])
      : undefined;

  const user = await prisma.user.create({
    data: {
      email,
      name: parsed.data.name.trim(),
      password,
      role: parsed.data.role,
      ...(parsed.data.role === "STAFF" ? { staffAllowedPaths: staffPaths ?? [] } : {}),
    },
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      createdAt: true,
      staffAllowedPaths: true,
    },
  });

  return NextResponse.json({ user });
}
