import { HTTP_METHODS } from "./request-types.ts";
import type { SaveRequestInput } from "./request-types.ts";

const METHODS = new Set<string>(HTTP_METHODS);

export function parseSaveRequestInput(input: unknown): SaveRequestInput | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const value = input as Record<string, unknown>;
  if (typeof value.name !== "string" || !value.name.trim() ||
      typeof value.method !== "string" || !METHODS.has(value.method.toUpperCase()) ||
      typeof value.url !== "string" || !value.url.trim() ||
      (value.headers !== undefined && (value.headers === null || typeof value.headers !== "object" ||
        Array.isArray(value.headers) || Object.values(value.headers).some((header) => typeof header !== "string"))) ||
      (value.body !== undefined && typeof value.body !== "string")) return null;

  return {
    name: value.name,
    method: value.method.toUpperCase() as SaveRequestInput["method"],
    url: value.url,
    headers: (value.headers ?? {}) as SaveRequestInput["headers"],
    body: value.body as string | undefined,
  };
}
