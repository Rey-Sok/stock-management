import type { FieldErrors, FieldValues, Resolver } from "react-hook-form";
import type { z } from "zod";

/**
 * Minimal Zod ↔ React Hook Form bridge (avoids Turbopack resolution issues
 * some setups hit with `@hookform/resolvers/zod`).
 */
export function zodResolver<
  T extends z.ZodTypeAny,
  Out extends FieldValues = z.infer<T> extends FieldValues ? z.infer<T> : FieldValues,
>(schema: T): Resolver<Out> {
  return (async (values: FieldValues) => {
    const parsed = await schema.safeParseAsync(values);
    if (parsed.success) {
      return { values: parsed.data as Out, errors: {} };
    }
    const errors: FieldErrors = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !errors[key]) {
        errors[key] = { type: issue.code, message: issue.message };
      }
    }
    return { values: {} as Out, errors };
  }) as unknown as Resolver<Out>;
}
