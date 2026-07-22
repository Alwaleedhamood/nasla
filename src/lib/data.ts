import { readDb } from "./db";
import { MusarType, Product } from "./types";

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
  let products = [...db.products]
    .map((p) => ({
      ...p,
      freeDelivery: p.freeDelivery || freeCatIds.has(p.categoryId),
      freeDeliveryHome: p.freeDeliveryHome || freeHomeCatIds.has(p.categoryId),
    }))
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
  return {
    ...product,
    freeDelivery: product.freeDelivery || !!cat?.freeDelivery,
    freeDeliveryHome: product.freeDeliveryHome || !!cat?.freeDeliveryHome,
  };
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
