"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CategoryForm, type CategoryFormValues } from "@/components/forms/category-form";
import { apiJson, ApiError } from "@/lib/http";
import { km } from "@/lib/km-ui";

function canManage(role: string | undefined) {
  return role === "ADMIN" || role === "MANAGER";
}

const cat = km.categories;
const c = km.common;

export default function CategoryDetailPage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { data: session } = useSession();
  const manage = canManage(session?.user?.role);
  const [defaults, setDefaults] = useState<CategoryFormValues | null>(null);

  useEffect(() => {
    apiJson<{ name: string; description: string | null }>(`/api/categories/${id}`)
      .then((row) =>
        setDefaults({
          name: row.name,
          description: row.description ?? "",
        })
      )
      .catch((e) => {
        toast.error(e instanceof ApiError ? e.message : c.notFound);
      });
  }, [id]);

  async function onSubmit(data: CategoryFormValues) {
    if (!manage) return;
    try {
      await apiJson(`/api/categories/${id}`, {
        method: "PUT",
        body: JSON.stringify(data),
      });
      toast.success(cat.updated);
      router.refresh();
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : cat.updateFail);
    }
  }

  async function onDelete() {
    if (!manage) return;
    if (!confirm(cat.deleteThisConfirm)) return;
    try {
      await apiJson(`/api/categories/${id}`, { method: "DELETE" });
      toast.success(cat.deleted);
      router.push("/categories");
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : cat.deleteFail);
    }
  }

  if (!defaults) {
    return <p className="text-sm text-zinc-500">{c.loading}</p>;
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{manage ? cat.editTitle : cat.viewTitle}</h1>
        <Link href="/categories" className="text-sm font-medium text-blue-600 hover:underline">
          {cat.backToList}
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{c.details}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <CategoryForm
            key={id}
            defaultValues={defaults}
            onSubmit={onSubmit}
            submitLabel={cat.saveChanges}
            readOnly={!manage}
          />
          {manage && (
            <Button type="button" variant="destructive" onClick={onDelete}>
              {cat.deleteCategory}
            </Button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
