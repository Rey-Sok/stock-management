"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ProductForm } from "@/components/forms/product-form";
import { km } from "@/lib/km-ui";

const p = km.products;
const c = km.common;

export default function NewProductPage() {
  const router = useRouter();

  return (
    <div className="mx-auto max-w-xl space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">{p.newTitle}</h1>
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
        <CardContent>
          <ProductForm mode="create" onDone={(pid) => router.push(`/products/${pid}`)} />
        </CardContent>
      </Card>
    </div>
  );
}
