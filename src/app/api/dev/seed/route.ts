import { NextResponse } from "next/server";
import { db, tenants, users } from "@/db";
import { eq } from "drizzle-orm";
import { hashPassword } from "@/lib/hash";

export const dynamic = "force-dynamic";

export async function POST() {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "Forbidden in production" }, { status: 403 });
  }
try {
  const existingAcme = await db.query.tenants.findFirst({ where: eq(tenants.slug, "acme") });
  const existingGlobex = await db.query.tenants.findFirst({ where: eq(tenants.slug, "globex") });

  const [acme] = existingAcme
    ? [existingAcme]
    : await db.insert(tenants).values({ slug: "acme", name: "Acme", plan: "free" }).returning();
  const [globex] = existingGlobex
    ? [existingGlobex]
    : await db.insert(tenants).values({ slug: "globex", name: "Globex", plan: "free" }).returning();

  const adminPassword = hashPassword("password");
  const memberPassword = adminPassword;

  async function ensureUser(email: string, tenantId: number, role: "admin" | "member") {
    const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
    if (existing) return existing;
    const [created] = await db
      .insert(users)
      .values({ email, tenantId, role, passwordHash: role === "admin" ? adminPassword : memberPassword })
      .returning();
    return created;
  }

  await Promise.all([
    ensureUser("admin@acme.test", acme.id, "admin"),
    ensureUser("user@acme.test", acme.id, "member"),
    ensureUser("admin@globex.test", globex.id, "admin"),
    ensureUser("user@globex.test", globex.id, "member"),
  ]);

    return NextResponse.json({ ok: true, tenants: [acme, globex] });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Internal server error", message: (error as Error).message }, { status: 500 });
  }
}

export const OPTIONS = () => new NextResponse(null, { status: 204 });

