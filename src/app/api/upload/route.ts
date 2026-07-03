import { NextResponse } from "next/server";
import convert from "heic-convert";
import { ensureAdmin } from "@/lib/guard";
import { genId } from "@/lib/db";
import { getSupabaseAdmin, UPLOADS_BUCKET } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(req: Request) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const formData = await req.formData();
  const files = formData.getAll("files");
  if (files.length === 0) {
    return NextResponse.json({ error: "لا توجد ملفات" }, { status: 400 });
  }

  const supabase = getSupabaseAdmin();
  const urls: string[] = [];

  for (const file of files) {
    if (!(file instanceof File)) continue;
    let bytes = Buffer.from(await file.arrayBuffer());
    let ext = (file.name.split(".").pop() || "jpg").toLowerCase();
    let contentType = file.type || "image/jpeg";

    // صور آيفون (HEIC/HEIF) لا تدعمها المتصفحات — نحوّلها إلى JPEG
    const isHeic =
      ext === "heic" || ext === "heif" || /heic|heif/i.test(file.type);
    if (isHeic) {
      try {
        const out = await convert({ buffer: bytes, format: "JPEG", quality: 0.9 });
        bytes = Buffer.from(out);
        ext = "jpg";
        contentType = "image/jpeg";
      } catch {
        return NextResponse.json(
          { error: "تعذّر تحويل صورة HEIC. حاول رفع صورة JPG/PNG." },
          { status: 400 }
        );
      }
    }

    const safeExt = ext.replace(/[^a-z0-9]/g, "") || "jpg";
    const filename = `${genId("img_")}.${safeExt}`;

    const { error } = await supabase.storage
      .from(UPLOADS_BUCKET)
      .upload(filename, bytes, { contentType, upsert: false });
    if (error) {
      return NextResponse.json(
        { error: "تعذّر رفع الصورة: " + error.message },
        { status: 500 }
      );
    }

    const { data } = supabase.storage.from(UPLOADS_BUCKET).getPublicUrl(filename);
    urls.push(data.publicUrl);
  }

  return NextResponse.json({ ok: true, urls });
}
