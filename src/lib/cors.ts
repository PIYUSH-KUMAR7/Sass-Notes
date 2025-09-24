import { NextRequest, NextResponse } from "next/server";

const ALLOW_ORIGIN = process.env.CORS_ORIGIN || "*";

export function withCors(res: NextResponse) {
  res.headers.set("Access-Control-Allow-Origin", ALLOW_ORIGIN);
  res.headers.set("Access-Control-Allow-Credentials", "true");
  res.headers.set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  return res;
}

export function handleCorsOptions(): NextResponse {
  const res = new NextResponse(null, { status: 204 });
  return withCors(res);
}

export function corsify<T extends any[]>(
  handler: (req: NextRequest, ...rest: T) => Promise<NextResponse> | NextResponse,
) {
  return async (req: NextRequest, ...rest: T): Promise<NextResponse> => {
    if (req.method === "OPTIONS") return handleCorsOptions();
    const res = await handler(req, ...rest);
    return withCors(res);
  };
}

