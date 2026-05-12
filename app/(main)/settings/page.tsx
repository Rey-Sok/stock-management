"use client";

import { useEffect, useState } from "react";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { STAFF_ASSIGNABLE_PATH_PREFIXES } from "@/lib/staff-module-paths";
import { km } from "@/lib/km-ui";

type UserRow = {
  id: string;
  name: string | null;
  email: string;
  role: string;
  createdAt: string;
  staffAllowedPaths?: unknown;
};

function normalizePathsFromApi(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw.filter((x): x is string => typeof x === "string");
}

function pathLabel(p: string): string {
  return (km.staffModules as Record<string, string>)[p] ?? p;
}

const roleLabel = (r: string) =>
  r === "ADMIN" || r === "STAFF" || r === "MANAGER"
    ? km.role[r as keyof typeof km.role]
    : r;

export default function SettingsPage() {
  const { data: session, status } = useSession();
  const role = session?.user?.role;
  const [users, setUsers] = useState<UserRow[]>([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newRole, setNewRole] = useState<"STAFF" | "MANAGER" | "ADMIN">("STAFF");
  const [newStaffPaths, setNewStaffPaths] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(STAFF_ASSIGNABLE_PATH_PREFIXES.map((p) => [p, false]))
  );
  const [err, setErr] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPaths, setEditPaths] = useState<Record<string, boolean>>({});
  const S = km.settings;
  const c = km.common;

  async function load() {
    const res = await fetch("/api/users", { credentials: "include" });
    if (!res.ok) return;
    const data = await res.json();
    setUsers(data.users ?? []);
  }

  useEffect(() => {
    if (status === "authenticated" && role === "ADMIN") load();
  }, [status, role]);

  function toggleNewPath(p: string) {
    setNewStaffPaths((prev) => ({ ...prev, [p]: !prev[p] }));
  }

  function selectedNewStaffPaths(): string[] {
    return STAFF_ASSIGNABLE_PATH_PREFIXES.filter((p) => newStaffPaths[p]);
  }

  async function add(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);
    if (newRole === "STAFF" && selectedNewStaffPaths().length === 0) {
      setErr(S.staffPathsRequired);
      return;
    }
    const res = await fetch("/api/users", {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        password,
        role: newRole,
        ...(newRole === "STAFF" ? { staffAllowedPaths: selectedNewStaffPaths() } : {}),
      }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(typeof j.error === "string" ? j.error : S.saveFailed);
      return;
    }
    setName("");
    setEmail("");
    setPassword("");
    setNewStaffPaths(Object.fromEntries(STAFF_ASSIGNABLE_PATH_PREFIXES.map((p) => [p, false])));
    load();
  }

  function openEditStaff(u: UserRow) {
    const current = normalizePathsFromApi(u.staffAllowedPaths);
    setEditingId(u.id);
    setEditPaths(
      Object.fromEntries(STAFF_ASSIGNABLE_PATH_PREFIXES.map((p) => [p, current.includes(p)]))
    );
  }

  async function saveEditStaff(userId: string) {
    setErr(null);
    const staffAllowedPaths = STAFF_ASSIGNABLE_PATH_PREFIXES.filter((p) => editPaths[p]);
    if (staffAllowedPaths.length === 0) {
      setErr(S.staffPathsRequiredEdit);
      return;
    }
    const res = await fetch(`/api/users/${userId}`, {
      method: "PATCH",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ staffAllowedPaths }),
    });
    if (!res.ok) {
      const j = await res.json().catch(() => ({}));
      setErr(typeof j.error === "string" ? j.error : S.saveFailed);
      return;
    }
    setEditingId(null);
    load();
  }

  if (status === "loading") return <p className="text-zinc-500">{c.loading}</p>;

  if (role !== "ADMIN") {
    return <p className="text-zinc-600">{S.adminOnly}</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">{S.title}</h1>
        <p className="text-sm text-zinc-500">{S.subtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{S.newUser}</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={add} className="grid max-w-2xl grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>{c.name}</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{c.email}</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>{c.password}</Label>
              <Input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>{S.role}</Label>
              <select
                className="flex h-10 w-full rounded-lg border border-zinc-200/90 bg-[var(--card)] px-3 text-sm shadow-sm dark:border-zinc-700 dark:bg-zinc-950/80 dark:text-zinc-50"
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as typeof newRole)}
              >
                <option value="STAFF">{S.roleStaff}</option>
                <option value="MANAGER">{S.roleManager}</option>
                <option value="ADMIN">{S.roleAdmin}</option>
              </select>
            </div>
            {newRole === "STAFF" && (
              <div className="space-y-2 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800 md:col-span-2">
                <Label>{S.staffAccessLabel}</Label>
                <p className="text-xs text-zinc-500">{S.staffAccessHint}</p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {STAFF_ASSIGNABLE_PATH_PREFIXES.map((p) => (
                    <label key={p} className="flex cursor-pointer items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={!!newStaffPaths[p]}
                        onChange={() => toggleNewPath(p)}
                      />
                      {pathLabel(p)}
                    </label>
                  ))}
                </div>
              </div>
            )}
            {err && <p className="text-sm text-red-600 md:col-span-2">{err}</p>}
            <div className="md:col-span-2">
              <Button type="submit" className="w-full">
                {S.createUser}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full text-left text-sm">
          <thead className="bg-zinc-100 dark:bg-zinc-900">
            <tr>
              <th className="p-3">{c.email}</th>
              <th className="p-3">{c.name}</th>
              <th className="p-3">{S.role}</th>
              <th className="p-3">{S.staffAccessCol}</th>
              <th className="p-3">{S.createdCol}</th>
              <th className="p-3 w-40" />
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="p-3">{u.email}</td>
                <td className="p-3">{u.name}</td>
                <td className="p-3">{roleLabel(u.role)}</td>
                <td className="p-3 text-zinc-600">
                  {u.role === "STAFF"
                    ? normalizePathsFromApi(u.staffAllowedPaths)
                        .map((p) => pathLabel(p))
                        .join(", ") || "—"
                    : "—"}
                </td>
                <td className="p-3 text-zinc-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="p-3">
                  {u.role === "STAFF" && (
                    <Button type="button" variant="outline" size="sm" onClick={() => openEditStaff(u)}>
                      {editingId === u.id ? S.editing : S.editAccess}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {editingId && (
        <Card>
          <CardHeader>
            <CardTitle>{S.editStaffTitle}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              {STAFF_ASSIGNABLE_PATH_PREFIXES.map((p) => (
                <label key={p} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!!editPaths[p]}
                    onChange={() => setEditPaths((prev) => ({ ...prev, [p]: !prev[p] }))}
                  />
                  {pathLabel(p)}
                </label>
              ))}
            </div>
            <div className="flex gap-2">
              <Button type="button" onClick={() => editingId && saveEditStaff(editingId)}>
                {S.saveAccess}
              </Button>
              <Button type="button" variant="ghost" onClick={() => setEditingId(null)}>
                {c.cancel}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
