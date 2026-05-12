"use client";

import Link from "next/link";
import { format } from "date-fns";
import { formatMoney } from "@/lib/format-currency";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { km } from "@/lib/km-ui";

export type ProductRow = {
  id: string;
  productCode: string;
  name: string;
  price: number;
  costPrice: number;
  quantity: number;
  image: string | null;
  createdAt: string;
  category: { name: string };
  supplier: { name: string };
};

export type ProductSortField =
  | "createdAt"
  | "name"
  | "productCode"
  | "price"
  | "quantity"
  | "costPrice"
  | "category"
  | "supplier";

const p = km.products;

function SortTh({
  label,
  field,
  activeField,
  order,
  onSort,
  align = "start",
}: {
  label: string;
  field: ProductSortField;
  activeField: ProductSortField;
  order: "asc" | "desc";
  onSort: (field: ProductSortField) => void;
  align?: "start" | "end";
}) {
  const active = activeField === field;
  return (
    <th
      className={cn(
        "p-3 font-medium align-middle",
        align === "end" ? "text-right" : "text-left"
      )}
    >
      <button
        type="button"
        className={cn(
          "flex w-full min-w-0 items-center gap-1 hover:text-zinc-950 dark:hover:text-zinc-50",
          align === "end" ? "justify-end" : "justify-start",
          active && "text-blue-600 dark:text-blue-400"
        )}
        onClick={() => onSort(field)}
      >
        <span className="truncate">{label}</span>
        <span className="shrink-0 tabular-nums" aria-hidden>
          {active ? (order === "desc" ? "↓" : "↑") : "⇅"}
        </span>
      </button>
    </th>
  );
}

export function ProductsDataTable({
  data,
  total,
  page,
  pageSize,
  sortBy,
  sortOrder,
  onPageChange,
  onSort,
  canEdit,
  canDelete,
  onDelete,
}: {
  data: ProductRow[];
  total: number;
  page: number;
  pageSize: number;
  sortBy: ProductSortField;
  sortOrder: "asc" | "desc";
  onPageChange: (page: number) => void;
  onSort: (field: ProductSortField) => void;
  canEdit: boolean;
  canDelete: boolean;
  onDelete?: (id: string) => void | Promise<void>;
}) {
  const c = km.common;
  return (
    <div className="space-y-3">
      <div className="overflow-x-auto rounded-lg border border-zinc-200 dark:border-zinc-800">
        <table className="w-full min-w-[800px] table-fixed border-collapse text-sm">
          <colgroup>
            <col className="w-[10%]" />
            <col className="w-[18%]" />
            <col className="w-[12%]" />
            <col className="w-[14%]" />
            <col className="w-[11%]" />
            <col className="w-[8%]" />
            <col className="w-[14%]" />
            <col className="w-[13%]" />
          </colgroup>
          <thead className="bg-zinc-100 dark:bg-zinc-900">
            <tr>
              <SortTh label={p.tableCode} field="productCode" activeField={sortBy} order={sortOrder} onSort={onSort} />
              <SortTh label={p.tableName} field="name" activeField={sortBy} order={sortOrder} onSort={onSort} />
              <SortTh label={p.tableCategory} field="category" activeField={sortBy} order={sortOrder} onSort={onSort} />
              <SortTh label={p.tableSupplier} field="supplier" activeField={sortBy} order={sortOrder} onSort={onSort} />
              <SortTh
                label={p.tablePrice}
                field="price"
                activeField={sortBy}
                order={sortOrder}
                onSort={onSort}
                align="end"
              />
              <SortTh
                label={p.tableQty}
                field="quantity"
                activeField={sortBy}
                order={sortOrder}
                onSort={onSort}
                align="end"
              />
              <SortTh label={p.tableCreated} field="createdAt" activeField={sortBy} order={sortOrder} onSort={onSort} />
              <th className="p-3 text-right font-medium align-middle">{c.actions}</th>
            </tr>
          </thead>
          <tbody>
            {data.map((row) => (
              <tr key={row.id} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="p-3 text-left align-middle font-mono text-xs tabular-nums">{row.productCode}</td>
                <td className="p-3 text-left align-middle">
                  <div className="flex min-w-0 items-center gap-2">
                    {row.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={row.image} alt="" className="h-8 w-8 shrink-0 rounded object-cover" />
                    ) : null}
                    <span className="min-w-0 truncate">{row.name}</span>
                  </div>
                </td>
                <td className="p-3 text-left align-middle text-zinc-600 dark:text-zinc-400">
                  <span className="line-clamp-2 break-words">{row.category.name}</span>
                </td>
                <td className="p-3 text-left align-middle text-zinc-600 dark:text-zinc-400">
                  <span className="line-clamp-2 break-words">{row.supplier.name}</span>
                </td>
                <td className="p-3 text-right align-middle tabular-nums">{formatMoney(row.price)}</td>
                <td className="p-3 text-right align-middle tabular-nums">
                  <span
                    className={
                      row.quantity === 0
                        ? "font-medium text-red-600"
                        : row.quantity < 5
                          ? "font-medium text-amber-600"
                          : ""
                    }
                  >
                    {row.quantity}
                  </span>
                </td>
                <td className="p-3 text-left align-middle whitespace-nowrap text-xs tabular-nums text-zinc-500">
                  {format(new Date(row.createdAt), "yyyy-MM-dd HH:mm")}
                </td>
                <td className="p-3 text-right align-middle">
                  <div className="flex flex-wrap items-center justify-end gap-3">
                    <Link
                      href={`/products/${row.id}`}
                      className="shrink-0 text-blue-600 hover:underline dark:text-blue-400"
                    >
                      {canEdit ? c.edit : c.view}
                    </Link>
                    {canDelete && onDelete && (
                      <button
                        type="button"
                        className="shrink-0 bg-transparent p-0 text-sm font-normal text-red-600 hover:text-red-700 hover:underline dark:text-red-400 dark:hover:text-red-300"
                        onClick={() => void onDelete(row.id)}
                      >
                        {c.delete}
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-zinc-500">
        <span>{p.pagination((page - 1) * pageSize + 1, Math.min(page * pageSize, total), total)}</span>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            {c.previous}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={page * pageSize >= total}
            onClick={() => onPageChange(page + 1)}
          >
            {c.next}
          </Button>
        </div>
      </div>
    </div>
  );
}
