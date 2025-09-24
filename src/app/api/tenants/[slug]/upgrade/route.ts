import { NextRequest, NextResponse } from "next/server";
import { db, tenants } from "@/db";
import { eq } from "drizzle-orm";
import { corsify, handleCorsOptions } from "@/lib/cors";
import { getAuthHeaderToken } from "@/lib/utils";
import { verifyJwt } from "@/lib/jwt";

export const POST = corsify(async (req: NextRequest, { params }: { params: Promise<{ slug: string }> }) => {
  const token = getAuthHeaderToken(req.headers.get("authorization") ?? undefined);
  const payload = verifyJwt(token);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (payload.role !== "admin") return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const { slug } = await params;
  const tenant = await db.query.tenants.findFirst({ where: eq(tenants.slug, slug) });
  if (!tenant) return NextResponse.json({ error: "Tenant not found" }, { status: 404 });
  if (tenant.id !== payload.tenantId) return NextResponse.json({ error: "Forbidden" }, { status: 403 });

  const [updated] = await db.update(tenants).set({ plan: "pro", updatedAt: new Date() }).where(eq(tenants.id, tenant.id)).returning();
  return NextResponse.json({ tenant: updated });
});

export const OPTIONS = handleCorsOptions;

