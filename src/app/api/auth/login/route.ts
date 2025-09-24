import { NextRequest, NextResponse } from "next/server";
import { db, tenants, users } from "@/db";
import { eq, and } from "drizzle-orm";
import { verifyPassword } from "@/lib/hash";
import { signJwt } from "@/lib/jwt";
import { corsify } from "@/lib/cors";

type Body = { email: string; password: string };

export const POST = corsify(async (req: NextRequest) => {
  const body = (await req.json()) as Body;
  if (!body?.email || !body?.password) {
    return NextResponse.json({ error: "Missing email or password" }, { status: 400 });
  }

  const user = await db.query.users.findFirst({
    where: eq(users.email, body.email.toLowerCase()),
    with: { tenant: true },
  });

  if (!user || !verifyPassword(body.password, user.passwordHash)) {
    return NextResponse.json({ error: "Invalid credentials" }, { status: 401 });
  }

  const token = signJwt({
    userId: user.id,
    tenantId: user.tenantId,
    tenantSlug: user.tenant!.slug,
    role: user.role,
  });

  return NextResponse.json({ token, user: { id: user.id, email: user.email, role: user.role, tenant: { id: user.tenantId, slug: user.tenant!.slug, name: user.tenant!.name, plan: user.tenant!.plan } } });
});

export const OPTIONS = () => new NextResponse(null, { status: 204 });

