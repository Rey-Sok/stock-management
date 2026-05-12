import type { NextRequest } from "next/server";
import { handlers } from "@/auth";

type AuthContext = { params: Promise<{ nextauth: string[] }> };

export const GET = handlers.GET as (
  req: NextRequest,
  ctx: AuthContext
) => Promise<Response>;

export const POST = handlers.POST as (
  req: NextRequest,
  ctx: AuthContext
) => Promise<Response>;
