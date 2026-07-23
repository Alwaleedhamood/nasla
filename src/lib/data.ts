import { readDb } from "./db";
import { MusarType, Product } from "./types";
import { computeFixedBoxPrice, resolveBoxItems } from "./box";

export async function getCategories() {
  const db = await readDb();
  return db.categories.sort((a, b) => a.createdAt - b.createdAt);
}

export async function getCategoryMap() {
  const cats = await getCategories();
  return new Map(cats.map((c) => [c.id, c]));
}

export async function getProducts(opts?: {
  category?: string;
  search?: string;
  featured?: boolean;
  size?: string;
  musarType?: string;
}): Promise<Product[]> {
  const db = await readDb();
  const freeCatIds = new Set(
    db.categories.filter((c) => c.freeDelivery).map((c) => c.id)
  );
  const freeHomeCatIds = new Set(
    db.categories.filter((c) => c.freeDeliveryHome).map((c) => c.id)
  );
  const byId = new Map<string, Product>(db.products.map((p) => [p.id, p]));
  let products = [...db.products]
    .map((p) => {
      const boxPrice = computeFixedBoxPrice(p, byId);
      return {
        ...p,
        freeDelivery: p.freeDelivery || freeCatIds.has(p.categoryId),
        freeDeliveryHome: p.freeDeliveryHome || freeHomeCatIds.has(p.categoryId),
        // البوكس ذو المحتوى الثابت والسعر المحسوب: يُعرض بمجموع أسعار محتوياته
        ...(boxPrice !== undefined ? { price: boxPrice } : {}),
      };
    })
    .sort((a, b) =>
      a.name.localeCompare(b.name, "ar", { numeric: true, sensitivity: "base" })
    );

  if (opts?.category) {
    const cat = db.categories.find(
      (c) => c.slug === opts.category || c.id === opts.category
    );
    products = cat ? products.filter((p) => p.categoryId === cat.id) : [];
  }
  if (opts?.size) {
    products = products.filter((p) => p.size === opts.size);
  }
  if (opts?.musarType) {
    products = products.filter((p) => p.musarType === opts.musarType);
  }
  if (opts?.featured) {
    products = products.filter((p) => p.featured);
  }
  if (opts?.search) {
    const q = opts.search.trim().toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        (p.shortDescription || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q)
    );
  }
  return products;
}

export async function getProductById(id: string) {
  const db = await readDb();
  const product = db.products.find((p) => p.id === id) || null;
  if (!product) return null;
  const cat = db.categories.find((c) => c.id === product.categoryId);
  const byId = new Map<string, Product>(db.products.map((p) => [p.id, p]));
  const boxPrice = computeFixedBoxPrice(product, byId);
  return {
    ...product,
    freeDelivery: product.freeDelivery || !!cat?.freeDelivery,
    freeDeliveryHome: product.freeDeliveryHome || !!cat?.freeDeliveryHome,
    ...(boxPrice !== undefined ? { price: boxPrice } : {}),
  };
}

// يجلب محتويات البوكس (اسم/صورة/سعر/القسم) لعرضها في صفحة المنتج
export async function getBoxContents(product: Product) {
  const db = await readDb();
  const byId = new Map<string, Product>(db.products.map((p) => [p.id, p]));
  const catName = new Map(db.categories.map((c) => [c.id, c.name]));
  return resolveBoxItems(product.boxItems, byId).map((b) => ({
    ...b,
    categoryName: b.categoryId ? catName.get(b.categoryId) || "" : "",
  }));
}

export async function getMusarTypes(): Promise<MusarType[]> {
  const db = await readDb();
  return db.musarTypes || [];
}

export async function getActiveAds() {
  const db = await readDb();
  return db.ads
    .filter((a) => a.active)
    .sort((a, b) => a.createdAt - b.createdAt);
}
