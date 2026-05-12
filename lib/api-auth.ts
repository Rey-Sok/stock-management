import { auth } from "@/auth";
import { NextResponse } from "next/server";
import type { UserRole } from "@/app/generated/prisma/enums";
import { normalizeStaffAllowedPaths, staffMayAccessApi } from "@/lib/staff-module-paths";

export type AuthedUser = {
  id: string;
  email: string;
  name?: string | null;
  role: UserRole;
};

export async function requireJsonAuth(
  req?: Request
): Promise<{ ok: true; user: AuthedUser } | { ok: false; res: NextResponse }> {
  const session = await auth();
  const u = session?.user;
  if (!u?.id || !u.email || !u.role) {
    return {
      ok: false,
      res: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  if (u.role === "STAFF" && req) {
    const allowed = normalizeStaffAllowedPaths(
      (u as { staffAllowedPaths?: unknown }).staffAllowedPaths
    );
    const pathname = new URL(req.url).pathname;
    if (!staffMayAccessApi(pathname, allowed)) {
      return {
        ok: false,
        res: NextResponse.json({ error: "Forbidden" }, { status: 403 }),
      };
    }
  }

  return {
    ok: true,
    user: { id: u.id, email: u.email, name: u.name, role: u.role as UserRole },
  };
}
