import { NextResponse } from "next/server";
import { readDb, writeDb, genId } from "@/lib/db";
import { ensureAdmin } from "@/lib/guard";
import { Order, OrderItem, Product } from "@/lib/types";
import {
  BOX_OPTION_NAME,
  BOX_WITH,
  DELIVERY_HOME_FEE,
  DELIVERY_OFFICE_FEE,
  DeliveryMethod,
} from "@/lib/constants";
import {
  computeBoxOptionsSurcharge,
  isBoxProduct,
  resolveBoxItems,
  sanitizeBoxItems,
} from "@/lib/box";

export const dynamic = "force-dynamic";

// Admin only: list all orders.
export async function GET() {
  const denied = ensureAdmin();
  if (denied) return denied;
  const db = await readDb();
  const orders = [...db.orders].sort((a, b) => b.createdAt - a.createdAt);
  return NextResponse.json(orders);
}

// Public: place an order.
export async function POST(req: Request) {
  const body = await req.json();
  const phone = (body.phone || "").toString().trim();
  const address = (body.address || "").toString().trim();
  const items: OrderItem[] = Array.isArray(body.items) ? body.items : [];

  if (!phone || !address || items.length === 0) {
    return NextResponse.json(
      { ok: false, error: "البيانات غير مكتملة" },
      { status: 400 }
    );
  }

  const db = await readDb();
  const byId = new Map<string, Product>(db.products.map((p) => [p.id, p]));

  // Recompute totals server-side using stored product prices.
  const normalizedItems: OrderItem[] = [];
  let subtotal = 0;
  let allFreeOffice = true;
  let allFreeHome = true;
  for (const item of items) {
    const product = db.products.find((p) => p.id === item.productId);
    if (!product) continue;
    const quantity = Math.max(1, Number(item.quantity) || 1);
    // العصي: السعر يتغير حسب اختيار "مع بوكس"
    const withBox =
      product.boxPrice &&
      item.selectedOptions?.[BOX_OPTION_NAME] === BOX_WITH;
    let unitPrice = withBox ? product.boxPrice! : product.price;

    // البوكس: نحسب محتوياته ونعيد حساب سعره من الخادم (مرجعية بالـ productId)
    let boxLineItems: OrderItem["boxItems"] | undefined;
    if (isBoxProduct(product)) {
      const requested = sanitizeBoxItems(
        (item as { boxItems?: unknown }).boxItems
      );
      // للمحتوى الثابت نعتمد محتويات المنتج المخزّنة؛ للاختيار نعتمد ما أرسله العميل
      const source =
        product.boxContentType === "choice" && requested.length
          ? requested
          : product.boxItems || [];
      const resolved = resolveBoxItems(source, byId);
      if (resolved.length) {
        boxLineItems = resolved;
        if (product.boxPriceType === "sum") {
          unitPrice = resolved.reduce(
            (sum, it) => sum + (it.price || 0) * it.quantity,
            0
          );
        }
      }
      // خيارات نوع المصار — تزيد أو تنقص سعر البوكس (لا يقل عن صفر)
      unitPrice = Math.max(
        0,
        unitPrice +
          computeBoxOptionsSurcharge(product.boxOptions, item.selectedOptions)
      );
    }

    const lineItem: OrderItem = {
      productId: product.id,
      name: product.name,
      price: unitPrice,
      quantity,
      image: product.images[0] || "",
      selectedOptions: item.selectedOptions || {},
      ...(boxLineItems ? { boxItems: boxLineItems } : {}),
    };
    subtotal += unitPrice * quantity;
    const cat = db.categories.find((c) => c.id === product.categoryId);
    const itemFreeOffice = product.freeDelivery || cat?.freeDelivery;
    const itemFreeHome = product.freeDeliveryHome || cat?.freeDeliveryHome;
    if (!itemFreeOffice) allFreeOffice = false;
    if (!itemFreeHome) allFreeHome = false;
    normalizedItems.push(lineItem);
  }

  if (normalizedItems.length === 0) {
    return NextResponse.json(
      { ok: false, error: "السلة فارغة" },
      { status: 400 }
    );
  }

  // التوصيل: مجاني إذا كانت كل المنتجات عليها العرض لتلك الوجهة
  const deliveryMethod: DeliveryMethod =
    body.deliveryMethod === "home" ? "home" : "office";
  const deliveryFee =
    deliveryMethod === "home"
      ? allFreeHome
        ? 0
        : DELIVERY_HOME_FEE
      : allFreeOffice
      ? 0
      : DELIVERY_OFFICE_FEE;
  const total = subtotal + deliveryFee;

  const order: Order = {
    id: genId("ord_"),
    items: normalizedItems,
    subtotal,
    deliveryMethod,
    deliveryFee,
    total,
    phone,
    address,
    notes: (body.notes || "").toString().trim(),
    status: "new",
    createdAt: Date.now(),
  };
  db.orders.push(order);
  await writeDb(db);
  // نُرجع الطلب الكامل (بأسعار الخادم المعاد حسابها) حتى تُبنى رسالة واتساب بدقة
  return NextResponse.json(
    { ok: true, orderId: order.id, order },
    { status: 201 }
  );
}
