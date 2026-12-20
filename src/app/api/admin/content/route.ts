import { NextResponse } from "next/server";
import { getContent, saveContent } from "@/lib/store";
import { isAdmin } from "@/lib/require-admin";
import type { Content } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await getContent());
}

export async function PUT(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const body = (await request.json().catch(() => null)) as Content | null;
  if (!body || typeof body !== "object" || !body.profile || !Array.isArray(body.projects)) {
    return NextResponse.json({ error: "Invalid content." }, { status: 400 });
  }
  return NextResponse.json(await saveContent(body));
}
