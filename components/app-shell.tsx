"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import type { UserRole } from "@/app/generated/prisma/enums";
import { cn } from "@/lib/utils";
import { km } from "@/lib/km-ui";
import {
  LayoutDashboard,
  Package,
  FolderTree,
  Truck,
  ShoppingCart,
  Receipt,
  Warehouse,
  FileBarChart,
  Settings,
  LogOut,
  Menu,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

type NavItem = {
  href: string;
  label: string;
  icon: React.ElementType;
  roles?: UserRole[];
};

const nav: NavItem[] = [
  { href: "/dashboard", label: km.nav.dashboard, icon: LayoutDashboard },
  { href: "/products", label: km.nav.products, icon: Package },
  { href: "/categories", label: km.nav.categories, icon: FolderTree },
  { href: "/suppliers", label: km.nav.suppliers, icon: Truck },
  { href: "/purchases", label: km.nav.purchases, icon: ShoppingCart },
  { href: "/sales", label: km.nav.sales, icon: Receipt },
  { href: "/inventory", label: km.nav.inventory, icon: Warehouse },
  { href: "/reports", label: km.nav.reports, icon: FileBarChart, roles: ["ADMIN", "MANAGER"] },
  { href: "/settings", label: km.nav.users, icon: Settings, roles: ["ADMIN"] },
];

function visibleNav(role: UserRole, staffAllowedPaths: string[] | undefined) {
  let items = nav.filter((n) => !n.roles || n.roles.includes(role));
  if (role === "STAFF" && staffAllowedPaths !== undefined) {
    const set = new Set(staffAllowedPaths);
    items = items.filter((n) => set.has(n.href));
  }
  return items;
}

const roleLabel: Record<UserRole, string> = {
  ADMIN: km.role.ADMIN,
  STAFF: km.role.STAFF,
  MANAGER: km.role.MANAGER,
};

export function AppShell({
  children,
  user,
}: {
  children: React.ReactNode;
  user: {
    name?: string | null;
    email?: string | null;
    role: UserRole;
    staffAllowedPaths?: string[];
  };
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();
  const role = (session?.user?.role ?? user.role) as UserRole;
  const staffPaths =
    role === "STAFF"
      ? (session?.user?.staffAllowedPaths ?? user.staffAllowedPaths ?? [])
      : undefined;

  const initial = (user.name?.trim()?.[0] ?? user.email?.trim()?.[0] ?? "?").toUpperCase();

  return (
    <div className="flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-[17rem] flex-col border-r border-zinc-200/80 bg-[color:var(--sidebar)] shadow-[4px_0_24px_-12px_rgba(15,23,42,0.08)] backdrop-blur-xl transition-transform dark:border-zinc-800/80 dark:shadow-[4px_0_32px_-8px_rgba(0,0,0,0.4)] lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        )}
      >
        <div className="flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200/70 px-4 dark:border-zinc-800/80">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--accent-muted)] text-[var(--accent)] ring-1 ring-[var(--accent)]/15">
            <Package className="h-5 w-5" aria-hidden />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold tracking-tight">{km.nav.appTitle}</p>
          </div>
        </div>
        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
          {visibleNav(role, staffPaths).map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-[background,box-shadow,color,transform] duration-150",
                  active
                    ? "bg-gradient-to-r from-[var(--accent)] to-teal-600 text-white shadow-md shadow-[color:var(--accent)]/25 dark:from-emerald-500 dark:to-teal-500 dark:text-zinc-950 dark:shadow-emerald-500/20"
                    : "text-zinc-600 hover:bg-zinc-100/90 hover:text-zinc-900 active:scale-[0.99] dark:text-zinc-400 dark:hover:bg-zinc-800/60 dark:hover:text-zinc-100"
                )}
              >
                <Icon
                  className={cn(
                    "h-[1.125rem] w-[1.125rem] shrink-0 transition-transform group-hover:scale-105",
                    active ? "text-white dark:text-zinc-950" : ""
                  )}
                />
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-zinc-200/70 p-3 dark:border-zinc-800/80">
          <div className="flex items-center gap-3 rounded-xl bg-zinc-100/60 px-3 py-2.5 dark:bg-zinc-900/50">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[var(--accent-muted)] text-sm font-semibold text-[var(--accent)]">
              {initial}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-medium text-[var(--foreground)]">
                {user.name || user.email}
              </p>
              <p className="truncate text-[11px] text-[var(--muted)]">{user.email}</p>
            </div>
          </div>
        </div>
      </aside>

      {open && (
        <button
          type="button"
          aria-label={km.nav.closeMenuAria}
          className="fixed inset-0 z-30 bg-zinc-950/40 backdrop-blur-[2px] lg:hidden"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="flex flex-1 flex-col lg:pl-[17rem]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-zinc-200/80 bg-[color:var(--header)] px-4 shadow-sm backdrop-blur-xl dark:border-zinc-800/80">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="lg:hidden"
            onClick={() => setOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <div className="flex flex-1 items-center justify-end gap-2 sm:gap-3">
            <span
              className="hidden max-w-[200px] truncate text-sm text-[var(--muted)] sm:inline md:max-w-xs"
              title={user.email ?? undefined}
            >
              {user.email}
            </span>
            <span className="rounded-full border border-[var(--accent)]/25 bg-[var(--accent-muted)] px-2.5 py-1 text-xs font-semibold text-[var(--accent)]">
              {roleLabel[role]}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => signOut({ callbackUrl: "/login" })}
            >
              <LogOut className="mr-1.5 h-4 w-4 opacity-80" />
              {km.nav.logout}
            </Button>
          </div>
        </header>
        <main className="relative flex-1 bg-gradient-to-b from-transparent via-transparent to-[var(--accent-muted)]/40 p-4 md:p-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
