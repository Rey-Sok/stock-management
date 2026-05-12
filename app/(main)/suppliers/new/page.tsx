"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SupplierForm, type SupplierFormValues } from "@/components/forms/supplier-form";
import { apiJson, ApiError } from "@/lib/http";
import { km } from "@/lib/km-ui";

const s = km.suppliers;
const c = km.common;

export default function NewSupplierPage() {
  const router = useRouter();

  async function onSubmit(data: SupplierFormValues) {
    try {
      await apiJson("/api/suppliers", {
        method: "POST",
        body: JSON.stringify(data),
      });
      toast.success(s.created);
      router.push("/suppliers");
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : s.createFail);
    }
  }

  const empty: SupplierFormValues = {
    name: "",
    companyName: "",
    phone: "",
    email: "",
    address: "",
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{s.newTitle}</h1>
        <Link href="/suppliers" className="text-sm font-medium text-blue-600 hover:underline">
          {s.backToList}
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{c.details}</CardTitle>
        </CardHeader>
        <CardContent>
          <SupplierForm defaultValues={empty} onSubmit={onSubmit} submitLabel={s.createSupplier} />
        </CardContent>
      </Card>
    </div>
  );
}
