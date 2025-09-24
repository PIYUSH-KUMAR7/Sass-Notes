import { NextRequest, NextResponse } from "next/server";
import { db, notes, tenants } from "@/db";
import { eq, and, count } from "drizzle-orm";
import { corsify, handleCorsOptions } from "@/lib/cors";
import { getAuthHeaderToken } from "@/lib/utils";
import { verifyJwt } from "@/lib/jwt";

export const GET = corsify(async (req: NextRequest) => {
  const token = getAuthHeaderToken(req.headers.get("authorization"));
  const payload = verifyJwt(token);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const data = await db.query.notes.findMany({
    where: eq(notes.tenantId, payload.tenantId),
    orderBy: (n, { desc }) => [desc(n.createdAt)],
  });
  return NextResponse.json({ notes: data });
});

export const POST = corsify(async (req: NextRequest) => {
  const token = getAuthHeaderToken(req.headers.get("authorization"));
  const payload = verifyJwt(token);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json()) as { title: string; content: string };
  if (!body?.title || !body?.content) {
    return NextResponse.json({ error: "Missing title or content" }, { status: 400 });
  }

  const tenant = await db.query.tenants.findFirst({ where: eq(tenants.id, payload.tenantId) });
  if (!tenant) return NextResponse.json({ error: "Tenant not found" }, { status: 404 });

  if (tenant.plan === "free") {
    const [{ value: existingCount }] = await db
      .select({ value: count() })
      .from(notes)
      .where(eq(notes.tenantId, payload.tenantId));
    if (existingCount >= 3) {
      return NextResponse.json({ error: "Note limit reached. Upgrade to Pro." }, { status: 402 });
    }
  }

  const [created] = await db
    .insert(notes)
    .values({ tenantId: payload.tenantId, authorId: payload.userId, title: body.title, content: body.content })
    .returning();
  return NextResponse.json({ note: created }, { status: 201 });
});

export const OPTIONS = handleCorsOptions;

