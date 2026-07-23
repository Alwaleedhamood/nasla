import { BoxContentType, BoxItem, BoxLineItem, BoxPriceType, Product } from "./types";

// تطبيع محتويات البوكس القادمة من الطلبات (مرجعية بالـ productId فقط)
export function sanitizeBoxItems(input: unknown): BoxItem[] {
  if (!Array.isArray(input)) return [];
  const out: BoxItem[] = [];
  for (const raw of input) {
    if (!raw || typeof raw !== "object") continue;
    const rec = raw as Record<string, unknown>;
    const productId = String(rec.productId ?? "").trim();
    if (!productId) continue;
    const quantity = Math.max(1, Math.floor(Number(rec.quantity) || 1));
    out.push({ productId, quantity });
  }
  return out;
}

export function normalizeBoxContentType(v: unknown): BoxContentType | undefined {
  return v === "choice" ? "choice" : v === "fixed" ? "fixed" : undefined;
}

export function normalizeBoxPriceType(v: unknown): BoxPriceType | undefined {
  return v === "sum" ? "sum" : v === "fixed" ? "fixed" : undefined;
}

// هل هذا المنتج بوكس مُهيّأ بمحتويات؟
export function isBoxProduct(product: Product): boolean {
  return (
    (product.boxItems?.length ?? 0) > 0 ||
    product.boxContentType === "fixed" ||
    product.boxContentType === "choice"
  );
}

// يحوّل مراجع محتويات البوكس إلى عناصر كاملة (اسم/صورة/سعر/القسم) من قائمة المنتجات
export function resolveBoxItems(
  items: BoxItem[] | undefined,
  byId: Map<string, Product>
): BoxLineItem[] {
  if (!items?.length) return [];
  const out: BoxLineItem[] = [];
  for (const it of items) {
    const p = byId.get(it.productId);
    if (!p) continue;
    out.push({
      productId: p.id,
      name: p.name,
      quantity: Math.max(1, Number(it.quantity) || 1),
      image: p.images?.[0] || "",
      price: p.price,
      categoryId: p.categoryId,
    });
  }
  return out;
}

// السعر الفعّال للبوكس ذي المحتوى الثابت والسعر المحسوب من المنتجات
// (للمحتوى القابل للاختيار يُحسب السعر وقت الاختيار/الطلب)
export function computeFixedBoxPrice(
  product: Product,
  byId: Map<string, Product>
): number | undefined {
  if (product.boxPriceType !== "sum") return undefined;
  if (product.boxContentType !== "fixed") return undefined;
  const resolved = resolveBoxItems(product.boxItems, byId);
  if (!resolved.length) return undefined;
  return resolved.reduce((sum, it) => sum + (it.price || 0) * it.quantity, 0);
}
