import { z } from "zod";

export const productCreateSchema = z.object({
  productCode: z.string().min(1).max(50),
  name: z.string().min(1).max(200),
  description: z.string().max(2000).optional().nullable(),
  price: z.coerce.number().nonnegative(),
  costPrice: z.coerce.number().nonnegative(),
  quantity: z.coerce.number().int().nonnegative().optional(),
  categoryId: z.string().uuid(),
  supplierId: z.string().uuid(),
  barcode: z.string().max(100).optional().nullable(),
  image: z.string().max(2000).optional().nullable(),
});

export const productUpdateSchema = productCreateSchema.partial();

export const categorySchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(2000).optional().nullable(),
});

export const supplierSchema = z.object({
  name: z.string().min(1).max(100),
  companyName: z.string().max(100).optional().nullable(),
  phone: z.string().max(30).optional().nullable(),
  email: z
    .string()
    .max(100)
    .optional()
    .nullable()
    .refine((v) => !v || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), { message: "អ៊ីមែលមិនត្រឹមត្រូវ" }),
  address: z.string().max(2000).optional().nullable(),
});

export const purchaseItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().positive(),
  costPrice: z.coerce.number().nonnegative(),
});

export const purchaseCreateSchema = z.object({
  supplierId: z.string().uuid(),
  items: z.array(purchaseItemSchema).min(1),
});

export const saleItemSchema = z.object({
  productId: z.string().uuid(),
  quantity: z.coerce.number().int().positive(),
  price: z.coerce.number().nonnegative(),
});

export const saleCreateSchema = z.object({
  items: z.array(saleItemSchema).min(1),
});

export const stockAdjustSchema = z.object({
  productId: z.string().uuid(),
  quantityDelta: z.coerce.number().int(),
  note: z.string().max(500).optional().nullable(),
});
