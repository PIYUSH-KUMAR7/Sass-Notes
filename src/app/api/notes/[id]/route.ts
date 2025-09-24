import { NextRequest, NextResponse } from "next/server";
import { db, notes } from "@/db";
import { eq, and } from "drizzle-orm";
import { corsify, handleCorsOptions } from "@/lib/cors";
import { getAuthHeaderToken } from "@/lib/utils";
import { verifyJwt } from "@/lib/jwt";

export const GET = corsify(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const token = getAuthHeaderToken(req.headers.get("authorization") ?? undefined);
  const payload = verifyJwt(token);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: idParam } = await params;
  const id = Number(idParam);
  const note = await db.query.notes.findFirst({ where: and(eq(notes.id, id), eq(notes.tenantId, payload.tenantId)) });
  if (!note) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ note });
});

export const PUT = corsify(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const token = getAuthHeaderToken(req.headers.get("authorization") ?? undefined);
  const payload = verifyJwt(token);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: idParam } = await params;
  const id = Number(idParam);
  const body = (await req.json()) as { title?: string; content?: string };
  const [updated] = await db
    .update(notes)
    .set({ title: body.title, content: body.content, updatedAt: new Date() })
    .where(and(eq(notes.id, id), eq(notes.tenantId, payload.tenantId)))
    .returning();
  if (!updated) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ note: updated });
});

export const DELETE = corsify(async (req: NextRequest, { params }: { params: Promise<{ id: string }> }) => {
  const token = getAuthHeaderToken(req.headers.get("authorization") ?? undefined);
  const payload = verifyJwt(token);
  if (!payload) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id: idParam } = await params;
  const id = Number(idParam);
  const [deleted] = await db.delete(notes).where(and(eq(notes.id, id), eq(notes.tenantId, payload.tenantId))).returning();
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ success: true });
});

export const OPTIONS = handleCorsOptions;

