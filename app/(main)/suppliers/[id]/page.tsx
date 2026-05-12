"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SupplierForm, type SupplierFormValues } from "@/components/forms/supplier-form";
import { apiJson, ApiError } from "@/lib/http";
import { km } from "@/lib/km-ui";

function canManage(role: string | undefined) {
  return role === "ADMIN" || role === "MANAGER";
}

const s = km.suppliers;
const c = km.common;

export default function SupplierDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { data: session } = useSession();
  const manage = canManage(session?.user?.role);
  const [defaults, setDefaults] = useState<SupplierFormValues | null>(null);

  useEffect(() => {
    apiJson<SupplierFormValues & { id: string }>(`/api/suppliers/${id}`)
      .then((row) =>
        setDefaults({
          name: row.name,
          companyName: row.companyName ?? "",
          phone: row.phone ?? "",
          email: row.email ?? "",
          address: row.address ?? "",
        })
      )
      .catch((e) => toast.error(e instanceof ApiError ? e.message : c.notFound));
  }, [id]);

  async function onSubmit(data: SupplierFormValues) {
    if (!manage) return;
    try {
      await apiJson(`/api/suppliers/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      toast.success(s.updated);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : s.updateFail);
    }
  }

  async function onDelete() {
    if (!manage) return;
    if (!confirm(s.deleteThisConfirm)) return;
    try {
      await apiJson(`/api/suppliers/${id}`, { method: "DELETE" });
      toast.success(s.deleted);
      router.push("/suppliers");
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : s.deleteFail);
    }
  }

  if (!defaults) return <p className="text-sm text-zinc-500">{c.loading}</p>;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{manage ? s.editTitle : s.viewTitle}</h1>
        <Link href="/suppliers" className="text-sm font-medium text-blue-600 hover:underline">
          {s.backToList}
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{c.details}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <SupplierForm
            key={id}
            defaultValues={defaults}
            onSubmit={onSubmit}
            submitLabel={s.saveChanges}
            readOnly={!manage}
          />
          {manage && (
            <Button type="button" variant="destructive" onClick={onDelete}>
              {s.deleteSupplier}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
