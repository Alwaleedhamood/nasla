import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { ensureAdmin } from "@/lib/guard";
import { MusarType } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.musarTypes || []);
}

// إضافة نوع جديد بسعر (وتخفيض اختياري)
export async function POST(req: Request) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json();
  const name = (body.name || "").toString().trim();
  const price = Number(body.price);
  if (!name) {
    return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
  }
  if (!Number.isFinite(price) || price < 0) {
    return NextResponse.json({ error: "السعر مطلوب" }, { status: 400 });
  }
  const db = await readDb();
  const types = db.musarTypes || [];
  if (types.some((t) => t.name === name)) {
    return NextResponse.json({ error: "النوع موجود مسبقًا" }, { status: 400 });
  }
  const type: MusarType = {
    name,
    price,
    oldPrice: body.oldPrice ? Number(body.oldPrice) : undefined,
  };
  types.push(type);
  db.musarTypes = types;
  await writeDb(db);
  return NextResponse.json(types, { status: 201 });
}

// تعديل نوع: الاسم و/أو السعر/التخفيض (مع تحديث المنتجات المرتبطة)
export async function PUT(req: Request) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json();
  const oldName = (body.oldName || "").toString().trim();
  const newName = (body.newName ?? oldName).toString().trim();
  if (!oldName || !newName) {
    return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
  }
  const db = await readDb();
  const types = db.musarTypes || [];
  const idx = types.findIndex((t) => t.name === oldName);
  if (idx === -1) {
    return NextResponse.json({ error: "النوع غير موجود" }, { status: 404 });
  }
  if (newName !== oldName && types.some((t) => t.name === newName)) {
    return NextResponse.json({ error: "النوع موجود مسبقًا" }, { status: 400 });
  }

  const price =
    body.price !== undefined && body.price !== ""
      ? Number(body.price)
      : types[idx].price;
  const oldPrice =
    body.oldPrice !== undefined
      ? body.oldPrice
        ? Number(body.oldPrice)
        : undefined
      : types[idx].oldPrice;

  types[idx] = { name: newName, price, oldPrice };
  db.musarTypes = types;

  // تحديث المنتجات: إعادة التسمية + مزامنة السعر/التخفيض
  db.products = db.products.map((p) =>
    p.musarType === oldName
      ? { ...p, musarType: newName, price, oldPrice }
      : p
  );

  await writeDb(db);
  return NextResponse.json(types);
}

// حذف نوع
export async function DELETE(req: Request) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json().catch(() => ({}));
  const name = (body.name || "").toString().trim();
  if (!name) {
    return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
  }
  const db = await readDb();
  db.musarTypes = (db.musarTypes || []).filter((t) => t.name !== name);
  await writeDb(db);
  return NextResponse.json(db.musarTypes);
}
