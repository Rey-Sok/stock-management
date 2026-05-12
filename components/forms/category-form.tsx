"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@/lib/zod-resolver";
import { z } from "zod";
import { categorySchema } from "@/validations/schemas";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { km } from "@/lib/km-ui";

export type CategoryFormValues = z.infer<typeof categorySchema>;

const c = km.common;

export function CategoryForm({
  defaultValues,
  onSubmit,
  submitLabel,
  disabled,
  readOnly,
}: {
  defaultValues: CategoryFormValues;
  onSubmit: (data: CategoryFormValues) => Promise<void>;
  submitLabel: string;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categorySchema),
    defaultValues,
  });

  return (
    <form
      onSubmit={readOnly ? (e) => e.preventDefault() : handleSubmit(onSubmit)}
      className="space-y-4"
      noValidate
    >
      <div className="space-y-2">
        <Label htmlFor="cat-name">{c.name}</Label>
        <Input id="cat-name" {...register("name")} disabled={disabled || readOnly} />
        {errors.name && (
          <p className="text-sm text-red-600">{errors.name.message}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="cat-desc">{c.description}</Label>
        <Input id="cat-desc" {...register("description")} disabled={disabled || readOnly} />
        {errors.description && (
          <p className="text-sm text-red-600">{errors.description.message}</p>
        )}
      </div>
      {!readOnly && (
        <Button type="submit" disabled={disabled || isSubmitting}>
          {isSubmitting ? c.saving : submitLabel}
        </Button>
      )}
    </form>
  );
}
