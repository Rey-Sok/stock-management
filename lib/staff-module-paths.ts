/** Top-level routes an admin may grant to a Staff user (must match sidebar `href`). */
export const STAFF_ASSIGNABLE_PATH_PREFIXES = [
  "/dashboard",
  "/products",
  "/categories",
  "/suppliers",
  "/purchases",
  "/sales",
  "/inventory",
] as const;

export type StaffAssignablePath = (typeof STAFF_ASSIGNABLE_PATH_PREFIXES)[number];

const assignableSet = new Set<string>(STAFF_ASSIGNABLE_PATH_PREFIXES);

export function normalizeStaffAllowedPaths(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === "string" && assignableSet.has(x));
}

export function pathnameMatchesStaffAllowlist(pathname: string, allowed: string[]): boolean {
  if (allowed.length === 0) return false;
  return allowed.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}

/** Map API path to the staff UI module that grants access. Returns null for auth routes (handled separately). */
export function staffApiPathModule(apiPathname: string): string | null | "BLOCKED" {
  if (apiPathname.startsWith("/api/auth")) return null;
  if (apiPathname.startsWith("/api/users")) return "BLOCKED";
  if (apiPathname.startsWith("/api/reports")) return "BLOCKED";
  if (apiPathname.startsWith("/api/dashboard")) return "/dashboard";
  if (apiPathname.startsWith("/api/products")) return "/products";
  if (apiPathname.startsWith("/api/upload/product-image")) return "/products";
  if (apiPathname.startsWith("/api/categories")) return "/categories";
  if (apiPathname.startsWith("/api/suppliers")) return "/suppliers";
  if (apiPathname.startsWith("/api/purchases")) return "/purchases";
  if (apiPathname.startsWith("/api/sales")) return "/sales";
  if (apiPathname.startsWith("/api/stock-movements")) return "/inventory";
  if (apiPathname.startsWith("/api/inventory")) return "/inventory";
  return "BLOCKED";
}

export function staffMayAccessApi(apiPathname: string, allowedPrefixes: string[]): boolean {
  const mod = staffApiPathModule(apiPathname);
  if (mod === null) return true;
  if (mod === "BLOCKED") return false;
  return allowedPrefixes.includes(mod);
}
