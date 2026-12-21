import { NextResponse } from "next/server";
import JSZip from "jszip";
import { generateProject } from "@/lib/generator";

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const project = body.project?.files ? body.project : generateProject(body.config || body || {});
    const zip = new JSZip();
    for (const file of project.files) {
      zip.file(file.path, file.content);
    }
    const buf = await zip.generateAsync({ type: "uint8array" });
    const safe = (project.config?.name || "game").replace(/[^A-Za-z0-9_-]/g, "_");
    return new NextResponse(Buffer.from(buf), {
      status: 200,
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${safe}_roblox_project.zip"`,
      },
    });
  } catch (e: any) {
    return NextResponse.json({ ok: false, error: e?.message || "Export failed" }, { status: 500 });
  }
}
