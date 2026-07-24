import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { ensureAdmin } from "@/lib/guard";
import {
  normalizeBoxContentType,
  normalizeBoxPriceType,
  sanitizeBoxItems,
  sanitizeBoxOptions,
} from "@/lib/box";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const db = await readDb();
  const product = db.products.find((p) => p.id === params.id);
  if (!product)
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  return NextResponse.json(product);
}

export async function PUT(
  req: Request,
  { params }: { params: { id: string } }
) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json();
  const db = await readDb();
  const idx = db.products.findIndex((p) => p.id === params.id);
  if (idx === -1)
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  const current = db.products[idx];
  db.products[idx] = {
    ...current,
    name: body.name ?? current.name,
    categoryId: body.categoryId ?? current.categoryId,
    price: body.price !== undefined ? Number(body.price) : current.price,
    oldPrice:
      body.oldPrice !== undefined
        ? body.oldPrice
          ? Number(body.oldPrice)
          : undefined
        : current.oldPrice,
    shortDescription: body.shortDescription ?? current.shortDescription,
    description: body.description ?? current.description,
    images: body.images ?? current.images,
    options: body.options ?? current.options,
    size:
      body.size !== undefined
        ? body.size
          ? String(body.size)
          : undefined
        : current.size,
    musarType:
      body.musarType !== undefined
        ? body.musarType
          ? String(body.musarType)
          : undefined
        : current.musarType,
    boxPrice:
      body.boxPrice !== undefined
        ? body.boxPrice
          ? Number(body.boxPrice)
          : undefined
        : current.boxPrice,
    variants:
      body.variants !== undefined
        ? Array.isArray(body.variants) && body.variants.length
          ? body.variants
          : undefined
        : current.variants,
    boxItems:
      body.boxItems !== undefined
        ? (() => {
            const b = sanitizeBoxItems(body.boxItems);
            return b.length ? b : undefined;
          })()
        : current.boxItems,
    boxContentType:
      body.boxContentType !== undefined
        ? normalizeBoxContentType(body.boxContentType)
        : current.boxContentType,
    requiredSelectionCount:
      body.requiredSelectionCount !== undefined
        ? body.requiredSelectionCount
          ? Math.max(1, Math.floor(Number(body.requiredSelectionCount) || 1))
          : undefined
        : current.requiredSelectionCount,
    boxPriceType:
      body.boxPriceType !== undefined
        ? normalizeBoxPriceType(body.boxPriceType)
        : current.boxPriceType,
    boxOptions:
      body.boxOptions !== undefined
        ? (() => {
            const o = sanitizeBoxOptions(body.boxOptions);
            return o.length ? o : undefined;
          })()
        : current.boxOptions,
    freeDelivery:
      body.freeDelivery !== undefined
        ? !!body.freeDelivery
        : current.freeDelivery,
    freeDeliveryHome:
      body.freeDeliveryHome !== undefined
        ? !!body.freeDeliveryHome
        : current.freeDeliveryHome,
    featured: body.featured !== undefined ? !!body.featured : current.featured,
    inStock: body.inStock !== undefined ? !!body.inStock : current.inStock,
  };
  await writeDb(db);
  return NextResponse.json(db.products[idx]);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const db = await readDb();
  db.products = db.products.filter((p) => p.id !== params.id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
