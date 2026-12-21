import { NextResponse } from "next/server";
import { generateProject } from "@/lib/generator";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const project = generateProject(body || {});
    return NextResponse.json({ ok: true, project });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Generation failed" }, { status: 500 });
  }
}
