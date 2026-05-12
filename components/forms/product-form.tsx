"use client";

import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@/lib/zod-resolver";
import { z } from "zod";
import { productCreateSchema } from "@/validations/schemas";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { apiJson, ApiError } from "@/lib/http";
import { km } from "@/lib/km-ui";

export type ProductFormValues = z.infer<typeof productCreateSchema>;

type Opt = { id: string; name: string };

const emptyDefaults: ProductFormValues = {
  productCode: "",
  name: "",
  description: "",
  price: 0,
  costPrice: 0,
  quantity: 0,
  categoryId: "",
  supplierId: "",
  barcode: "",
  image: "",
};

const f = km.productForm;

export function ProductForm({
  mode,
  productId,
  onDone,
  readOnly,
}: {
  mode: "create" | "edit";
  productId?: string;
  onDone: (productId: string) => void;
  readOnly?: boolean;
}) {
  const [categories, setCategories] = useState<Opt[]>([]);
  const [suppliers, setSuppliers] = useState<Opt[]>([]);
  const [loaded, setLoaded] = useState(mode === "create");

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productCreateSchema),
    defaultValues: emptyDefaults,
  });

  useEffect(() => {
    apiJson<{ items: Opt[] }>("/api/categories")
      .then((c) => setCategories(c.items ?? []))
      .catch(() => toast.error(f.loadCategoriesFail));
    apiJson<{ items: Opt[] }>("/api/suppliers")
      .then((s) => setSuppliers(s.items ?? []))
      .catch(() => toast.error(f.loadSuppliersFail));
  }, []);

  useEffect(() => {
    if (mode !== "edit" || !productId) return;
    let cancelled = false;
    apiJson<{
      productCode: string;
      name: string;
      description: string | null;
      price: number;
      costPrice: number;
      quantity: number;
      categoryId: string;
      supplierId: string;
      barcode: string | null;
      image: string | null;
    }>(`/api/products/${productId}`)
      .then((p) => {
        if (cancelled) return;
        reset({
          productCode: p.productCode,
          name: p.name,
          description: p.description ?? "",
          price: p.price,
          costPrice: p.costPrice,
          quantity: p.quantity,
          categoryId: p.categoryId,
          supplierId: p.supplierId,
          barcode: p.barcode ?? "",
          image: p.image ?? "",
        });
        setLoaded(true);
      })
      .catch((e) => {
        toast.error(e instanceof ApiError ? e.message : f.loadProductFail);
      });
    return () => {
      cancelled = true;
    };
  }, [mode, productId, reset]);

  async function uploadFile(file: File) {
    const fd = new FormData();
    fd.set("file", file);
    const res = await fetch("/api/upload/product-image", {
      method: "POST",
      body: fd,
      credentials: "include",
    });
    if (!res.ok) throw new Error(f.uploadFail);
    const j = (await res.json()) as { url: string };
    setValue("image", j.url);
    toast.success(f.imageUploaded);
  }

  async function submit(values: ProductFormValues) {
    if (readOnly) return;
    const body = {
      ...values,
      description: values.description || null,
      barcode: values.barcode || null,
      image: values.image || null,
    };
    try {
      if (mode === "create") {
        const p = await apiJson<{ id: string }>("/api/products", {
          method: "POST",
          body: JSON.stringify(body),
        });
        toast.success(f.created);
        onDone(p.id);
      } else if (productId) {
        await apiJson(`/api/products/${productId}`, {
          method: "PUT",
          body: JSON.stringify(body),
        });
        toast.success(f.updated);
        onDone(productId);
      }
    } catch (e) {
      toast.error(e instanceof ApiError ? e.message : f.saveFail);
    }
  }

  if (!loaded) {
    return <p className="text-sm text-zinc-500">{km.common.loadingProduct}</p>;
  }

  return (
    <form
      onSubmit={readOnly ? (e) => e.preventDefault() : handleSubmit(submit)}
      className="space-y-4"
      noValidate
    >
      <div className="space-y-2">
        <Label>{f.code}</Label>
        <Input {...register("productCode")} disabled={mode === "edit" || readOnly} />
        {errors.productCode && (
          <p className="text-sm text-red-600">{errors.productCode.message}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label>{f.name}</Label>
        <Input {...register("name")} disabled={readOnly} />
        {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
      </div>
      <div className="space-y-2">
        <Label>{f.description}</Label>
        <Input {...register("description")} disabled={readOnly} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>{f.price}</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            {...register("price", { valueAsNumber: true })}
            disabled={readOnly}
          />
          {errors.price && <p className="text-sm text-red-600">{errors.price.message}</p>}
        </div>
        <div className="space-y-2">
          <Label>{f.costPrice}</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            {...register("costPrice", { valueAsNumber: true })}
            disabled={readOnly}
          />
          {errors.costPrice && (
            <p className="text-sm text-red-600">{errors.costPrice.message}</p>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <Label>{f.quantity}</Label>
        <Input
          type="number"
          min="0"
          {...register("quantity", { valueAsNumber: true })}
          disabled={readOnly}
        />
        {errors.quantity && (
          <p className="text-sm text-red-600">{errors.quantity.message}</p>
        )}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label>{f.category}</Label>
          <Controller
            name="categoryId"
            control={control}
            render={({ field }) => (
              <select
                className="h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                {...field}
                disabled={readOnly}
              >
                <option value="">{f.select}</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            )}
          />
          {errors.categoryId && (
            <p className="text-sm text-red-600">{errors.categoryId.message}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>{f.supplier}</Label>
          <Controller
            name="supplierId"
            control={control}
            render={({ field }) => (
              <select
                className="h-9 w-full rounded-md border border-zinc-300 bg-white px-2 text-sm dark:border-zinc-600 dark:bg-zinc-950"
                {...field}
                disabled={readOnly}
              >
                <option value="">{f.select}</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            )}
          />
          {errors.supplierId && (
            <p className="text-sm text-red-600">{errors.supplierId.message}</p>
          )}
        </div>
      </div>
      <div className="space-y-2">
        <Label>{f.barcode}</Label>
        <Input {...register("barcode")} disabled={readOnly} />
      </div>
      {!readOnly && (
        <div className="space-y-2">
          <Label>{f.image}</Label>
          <Input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) uploadFile(file).catch(() => toast.error(f.uploadImageFail));
            }}
          />
          {errors.image && <p className="text-sm text-red-600">{errors.image.message}</p>}
        </div>
      )}
      {!readOnly && (
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? km.common.saving : mode === "create" ? f.create : f.saveChanges}
        </Button>
      )}
    </form>
  );
}
