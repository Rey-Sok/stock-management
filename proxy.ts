import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";
import { normalizeStaffAllowedPaths, pathnameMatchesStaffAllowlist } from "@/lib/staff-module-paths";

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const token = await getToken({
    req,
    secret: process.env.AUTH_SECRET,
  });
  const loggedIn = !!token;

  if (pathname === "/register") {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  const isLogin = pathname === "/login";

  if (pathname === "/") {
    if (loggedIn) {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  if (pathname === "/no-access") {
    if (!loggedIn) return NextResponse.redirect(new URL("/login", req.nextUrl));
    return NextResponse.next();
  }

  if (!loggedIn && !isLogin) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  if (loggedIn && isLogin) {
    return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
  }

  if (loggedIn && token?.role === "STAFF") {
    const allowed = normalizeStaffAllowedPaths(token.staffAllowedPaths);
    const isNoAccess = pathname === "/no-access";
    const staffAllowedHere = pathnameMatchesStaffAllowlist(pathname, allowed);
    if (!staffAllowedHere && !isNoAccess) {
      return NextResponse.redirect(new URL("/no-access", req.nextUrl));
    }
    if (isNoAccess && staffAllowedHere && allowed.length > 0) {
      return NextResponse.redirect(new URL(allowed[0]!, req.nextUrl));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/",
    "/no-access",
    "/dashboard/:path*",
    "/products/:path*",
    "/categories/:path*",
    "/suppliers/:path*",
    "/purchases/:path*",
    "/sales/:path*",
    "/inventory/:path*",
    "/reports/:path*",
    "/settings",
    "/login",
    "/register",
  ],
};
