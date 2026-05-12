import type { UserRole } from "@/app/generated/prisma/enums";

export function canManageCatalog(role: UserRole): boolean {
  return role === "ADMIN" || role === "MANAGER";
}

export function canManageUsers(role: UserRole): boolean {
  return role === "ADMIN";
}

export function canCreatePurchaseOrSale(role: UserRole): boolean {
  return role === "ADMIN" || role === "STAFF" || role === "MANAGER";
}

export function canViewReports(role: UserRole): boolean {
  return role === "ADMIN" || role === "MANAGER";
}

export function canAdjustStock(role: UserRole): boolean {
  return role === "ADMIN" || role === "MANAGER";
}
