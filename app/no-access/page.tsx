"use client";

import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { km } from "@/lib/km-ui";

export default function NoAccessPage() {
  const n = km.noAccess;
  return (
    <div className="auth-surface flex min-h-screen items-center justify-center p-4 sm:p-6">
      <Card className="w-full max-w-md border-0 bg-[var(--card)]/95 shadow-2xl shadow-zinc-950/10 ring-1 ring-zinc-950/[0.04] backdrop-blur-sm dark:shadow-black/40 dark:ring-white/[0.06]">
        <CardHeader>
          <CardTitle>{n.title}</CardTitle>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">{n.description}</p>
        </CardHeader>
        <CardContent>
          <Button type="button" variant="outline" className="w-full" onClick={() => signOut({ callbackUrl: "/login" })}>
            {n.signOut}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
