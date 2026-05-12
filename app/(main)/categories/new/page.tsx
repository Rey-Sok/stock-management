"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CategoryForm, type CategoryFormValues } from "@/components/forms/category-form";
import { apiJson, ApiError } from "@/lib/http";
import { km } from "@/lib/km-ui";

const cat = km.categories;
const c = km.common;

export default function NewCategoryPage() {
  const router = useRouter();

  async function onSubmit(data: CategoryFormValues) {
    try {
      await apiJson("/api/categories", {
        method: "POST",
        body: JSON.stringify(data),
      });
      toast.success(cat.created);
      router.push("/categories");
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : cat.createFail);
    }
  }

  return (
    <div className="mx-auto max-w-lg space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{cat.newTitle}</h1>
        <Link href="/categories" className="text-sm font-medium text-blue-600 hover:underline">
          {cat.backToList}
        </Link>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>{c.details}</CardTitle>
        </CardHeader>
        <CardContent>
          <CategoryForm
            defaultValues={{ name: "", description: "" }}
            onSubmit={onSubmit}
            submitLabel={cat.newCategory}
          />
        </CardContent>
      </Card>
    </div>
  );
}
