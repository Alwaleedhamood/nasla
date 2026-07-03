import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { ensureAdmin } from "@/lib/guard";

export const dynamic = "force-dynamic";

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json();
  const db = await readDb();
  const idx = db.ads.findIndex((a) => a.id === params.id);
  if (idx === -1)
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const current = db.ads[idx];
  db.ads[idx] = {
    ...current,
    title: body.title ?? current.title,
    subtitle: body.subtitle ?? current.subtitle,
    image: body.image ?? current.image,
    link: body.link ?? current.link,
    badge: body.badge ?? current.badge,
    active: body.active !== undefined ? !!body.active : current.active,
  };
  await writeDb(db);
  return NextResponse.json(db.ads[idx]);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const db = await readDb();
  db.ads = db.ads.filter((a) => a.id !== params.id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
