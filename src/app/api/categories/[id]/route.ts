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
  const idx = db.categories.findIndex((c) => c.id === params.id);
  if (idx === -1)
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  db.categories[idx] = {
    ...db.categories[idx],
    name: body.name ?? db.categories[idx].name,
    slug: body.slug ?? db.categories[idx].slug,
    description: body.description ?? db.categories[idx].description,
    image: body.image ?? db.categories[idx].image,
    freeDelivery:
      body.freeDelivery !== undefined
        ? !!body.freeDelivery
        : db.categories[idx].freeDelivery,
    freeDeliveryHome:
      body.freeDeliveryHome !== undefined
        ? !!body.freeDeliveryHome
        : db.categories[idx].freeDeliveryHome,
  };
  await writeDb(db);
  return NextResponse.json(db.categories[idx]);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const db = await readDb();
  db.categories = db.categories.filter((c) => c.id !== params.id);
  // Remove products belonging to this category as well.
  db.products = db.products.filter((p) => p.categoryId !== params.id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
