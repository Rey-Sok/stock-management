"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@/lib/zod-resolver";
import { z } from "zod";
import { supplierSchema } from "@/validations/schemas";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { km } from "@/lib/km-ui";

export type SupplierFormValues = z.infer<typeof supplierSchema>;

const c = km.common;

export function SupplierForm({
  defaultValues,
  onSubmit,
  submitLabel,
  disabled,
  readOnly,
}: {
  defaultValues: SupplierFormValues;
  onSubmit: (data: SupplierFormValues) => Promise<void>;
  submitLabel: string;
  disabled?: boolean;
  readOnly?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(supplierSchema),
    defaultValues,
  });

  return (
    <form
      onSubmit={readOnly ? (e) => e.preventDefault() : handleSubmit(onSubmit)}
      className="grid gap-4 sm:grid-cols-2"
      noValidate
    >
      <div className="space-y-2">
        <Label htmlFor="sup-name">{c.name}</Label>
        <Input id="sup-name" {...register("name")} disabled={disabled || readOnly} />
        {errors.name && <p className="text-sm text-red-600">{errors.name.message}</p>}
      </div>
      <div className="space-y-2">
        <Label htmlFor="sup-company">{c.company}</Label>
        <Input id="sup-company" {...register("companyName")} disabled={disabled || readOnly} />
        {errors.companyName && (
          <p className="text-sm text-red-600">{errors.companyName.message}</p>
        )}
      </div>
      <div className="space-y-2">
        <Label htmlFor="sup-phone">{c.phone}</Label>
        <Input id="sup-phone" {...register("phone")} disabled={disabled || readOnly} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="sup-email">{c.email}</Label>
        <Input id="sup-email" type="email" {...register("email")} disabled={disabled || readOnly} />
        {errors.email && <p className="text-sm text-red-600">{errors.email.message}</p>}
      </div>
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="sup-address">{c.address}</Label>
        <Input id="sup-address" {...register("address")} disabled={disabled || readOnly} />
      </div>
      {!readOnly && (
        <div className="sm:col-span-2">
          <Button type="submit" disabled={disabled || isSubmitting}>
            {isSubmitting ? c.saving : submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
}
