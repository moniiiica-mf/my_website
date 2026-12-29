import { NextResponse } from "next/server";
import { saveUpload } from "@/lib/store";
import { isAdmin } from "@/lib/require-admin";

export async function POST(request: Request) {
  if (!(await isAdmin())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json({ error: "Upload was too large or got cut off. Try fewer files at a time." }, { status: 400 });
  }
  const files = form.getAll("file").filter((f): f is File => f instanceof File);
  if (files.length === 0) return NextResponse.json({ error: "No file." }, { status: 400 });
  try {
    const urls = [];
    for (const f of files) urls.push(await saveUpload(f));
    return NextResponse.json({ urls });
  } catch (err) {
    return NextResponse.json({ error: (err as Error).message }, { status: 400 });
  }
}
