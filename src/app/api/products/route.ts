import { NextResponse } from "next/server";
import { readDb, writeDb, genId } from "@/lib/db";
import { ensureAdmin } from "@/lib/guard";
import { Product } from "@/lib/types";
import {
  normalizeBoxContentType,
  normalizeBoxPriceType,
  sanitizeBoxItems,
  sanitizeBoxOptions,
} from "@/lib/box";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const search = searchParams.get("search");
  const featured = searchParams.get("featured");

  const db = await readDb();
  let products = db.products;

  if (category) {
    const cat = db.categories.find(
      (c) => c.slug === category || c.id === category
    );
    if (cat) products = products.filter((p) => p.categoryId === cat.id);
    else products = [];
  }
  if (featured === "true") {
    products = products.filter((p) => p.featured);
  }
  if (search) {
    const q = search.trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.shortDescription || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
    );
  }

  products = [...products].sort((a, b) =>
    a.name.localeCompare(b.name, "ar", { numeric: true, sensitivity: "base" })
  );

  return NextResponse.json(products);
}

export async function POST(req: Request) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json();
  const db = await readDb();
  const product: Product = {
    id: genId("prod_"),
    name: body.name,
    categoryId: body.categoryId,
    price: Number(body.price) || 0,
    oldPrice: body.oldPrice ? Number(body.oldPrice) : undefined,
    shortDescription: body.shortDescription || "",
    description: body.description || "",
    images: Array.isArray(body.images) ? body.images : [],
    options: Array.isArray(body.options) ? body.options : [],
    size: body.size ? String(body.size) : undefined,
    musarType: body.musarType ? String(body.musarType) : undefined,
    boxPrice: body.boxPrice ? Number(body.boxPrice) : undefined,
    variants: Array.isArray(body.variants) ? body.variants : undefined,
    boxItems: (() => {
      const b = sanitizeBoxItems(body.boxItems);
      return b.length ? b : undefined;
    })(),
    boxContentType: normalizeBoxContentType(body.boxContentType),
    requiredSelectionCount: body.requiredSelectionCount
      ? Math.max(1, Math.floor(Number(body.requiredSelectionCount) || 1))
      : undefined,
    boxPriceType: normalizeBoxPriceType(body.boxPriceType),
    boxOptions: (() => {
      const o = sanitizeBoxOptions(body.boxOptions);
      return o.length ? o : undefined;
    })(),
    freeDelivery: !!body.freeDelivery,
    freeDeliveryHome: !!body.freeDeliveryHome,
    featured: !!body.featured,
    inStock: body.inStock !== false,
    createdAt: Date.now(),
  };
  db.products.push(product);
  await writeDb(db);
  return NextResponse.json(product, { status: 201 });
}
