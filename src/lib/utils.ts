import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getAuthHeaderToken(headerValue?: string | null): string | undefined {
  if (!headerValue) return undefined;
  const [scheme, token] = headerValue.split(" ");
  if (scheme?.toLowerCase() !== "bearer" || !token) return undefined;
  return token;
}

export function json(data: unknown, init?: number | ResponseInit) {
  const status = typeof init === "number" ? init : undefined;
  const resInit: ResponseInit | undefined = typeof init === "number" ? { status } : init;
  return Response.json(data, resInit);
}