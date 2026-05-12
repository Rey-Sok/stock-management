"use client";

import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductForm } from "@/components/forms/product-form";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiJson, ApiError } from "@/lib/http";
import { km } from "@/lib/km-ui";

function canManage(role: string | undefined) {
  return role === "ADMIN" || role === "MANAGER";
}

const p = km.products;
const c = km.common;

export default function ProductDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { data: session } = useSession();
  const manage = canManage(session?.user?.role);

  async function onDelete() {
    if (!confirm(p.deleteConfirm)) return;
    try {
      await apiJson(`/api/products/${id}`, { method: "DELETE" });
      toast.success(p.deleted);
      router.push("/products");
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : p.deleteFail);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{manage ? p.editTitle : p.viewTitle}</h1>
        <Link
          href="/products"
          className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-300 bg-transparent px-4 text-sm font-medium hover:bg-zinc-100 dark:border-zinc-600 dark:hover:bg-zinc-900"
        >
          {c.back}
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{c.details}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <ProductForm
            mode="edit"
            productId={id}
            readOnly={!manage}
            onDone={() => router.refresh()}
          />
          {manage && (
            <Button type="button" variant="destructive" onClick={onDelete}>
              {p.deleteProduct}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
