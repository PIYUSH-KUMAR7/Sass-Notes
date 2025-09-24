import { NextResponse } from "next/server";
import { corsify } from "@/lib/cors";

export const dynamic = "force-dynamic";

export const GET = corsify(async () => {
  return NextResponse.json({ status: "ok" });
});

export const OPTIONS = () => new NextResponse(null, { status: 204 });

