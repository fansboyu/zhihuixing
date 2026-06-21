import type { ZodTypeAny, z } from "zod";

export function parseBody<T extends ZodTypeAny>(schema: T, body: unknown): z.infer<T> {
  return schema.parse(body);
}

export function parseQuery<T extends ZodTypeAny>(schema: T, query: unknown): z.infer<T> {
  return schema.parse(query);
}

export function parseParams<T extends ZodTypeAny>(schema: T, params: unknown): z.infer<T> {
  return schema.parse(params);
}
