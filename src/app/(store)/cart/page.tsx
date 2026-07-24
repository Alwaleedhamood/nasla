"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import Price from "@/components/Price";
import { formatPrice, CURRENCY } from "@/lib/format";
import {
  DeliveryMethod,
  DELIVERY_HOME_FEE,
  DELIVERY_OFFICE_FEE,
} from "@/lib/constants";
import {
  BagIcon,
  CheckIcon,
  MinusIcon,
  PhoneIcon,
  PinIcon,
  PlusIcon,
  RiyalIcon,
  TrashIcon,
} from "@/components/icons";

// رقم واتساب المتجر (صيغة دولية بدون + أو مسافات) — من متغير البيئة
const WHATSAPP_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "";
// أساس الموقع لتحويل مسارات الصور النسبية إلى روابط كاملة داخل الرسالة
const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "";
// مفتاح تخزين السلة (مطابق لـ CartContext) — لضمان تفريغ السلة قبل مغادرة الصفحة
const CART_STORAGE_KEY = "naslah_cart";

// شكل المنتج المستخدم في بناء الرسالة (متوافق مع عناصر السلة وعناصر الطلب من الخادم)
type MessageItem = {
  name: string;
  price: number;
  quantity: number;
  image?: string;
  selectedOptions?: Record<string, string>;
  boxItems?: { name: string; quantity: number; image?: string }[];
};

function money(value: number): string {
  return `${formatPrice(value)} ${CURRENCY}`;
}

// يحوّل رابط الصورة إلى رابط عام كامل (https://...) — يترك روابط Supabase/الخارجية كما هي،
// ويحوّل المسارات النسبية باستخدام رابط الموقع الأساسي، وإلا window.location.origin
function getAbsoluteImageUrl(img?: string): string {
  const u = (img || "").trim();
  if (!u) return "";
  if (/^https?:\/\//i.test(u)) return u;
  const base =
    SITE_URL || (typeof window !== "undefined" ? window.location.origin : "");
  if (!base) return "";
  return `${base.replace(/\/$/, "")}${u.startsWith("/") ? "" : "/"}${u}`;
}

// يبني نص رسالة واتساب ديناميكيًا من بيانات السلة (بدون حقول فارغة)
function buildWhatsAppMessage(opts: {
  orderNo: string;
  name: string;
  phone: string;
  address: string;
  items: MessageItem[];
  deliveryFee: number;
  grandTotal: number;
  notes: string;
}): string {
  const { orderNo, name, phone, address, items, deliveryFee, grandTotal, notes } =
    opts;

  const lines: string[] = [];
  lines.push("السلام عليكم، أرغب في تأكيد طلبي ✅");
  lines.push("");
  lines.push(`رقم الطلب: #${orderNo}`);
  lines.push("");
  lines.push("بيانات العميل:");
  if (name.trim()) lines.push(`الاسم: ${name.trim()}`);
  lines.push(`رقم الهاتف: ${phone.trim()}`);
  lines.push(`موقع التوصيل: ${address.trim()}`);
  lines.push("");
  lines.push("تفاصيل الطلب:");
  lines.push("");

  items.forEach((it, i) => {
    lines.push(`${i + 1}. ${it.name}`);
    // كل خيار في سطر مستقل (اللون / المقاس / الإضافات...) — بدون سطور فارغة
    Object.entries(it.selectedOptions || {}).forEach(([k, v]) => {
      if (String(v).trim()) lines.push(`${k}: ${v}`);
    });
    lines.push(`الكمية: ${it.quantity}`);
    lines.push(`السعر: ${money(it.price * it.quantity)}`);
    const img = getAbsoluteImageUrl(it.image);
    if (img) {
      lines.push("صورة المنتج:");
      lines.push(img);
    }
    // محتويات البوكس (إن وجدت) — الاسم + صورة كل قطعة اختارها الزبون
    if (it.boxItems?.length) {
      lines.push("");
      lines.push("محتويات البوكس:");
      it.boxItems.forEach((b, bi) => {
        lines.push(
          `${bi + 1}) ${b.name}${b.quantity > 1 ? ` ×${b.quantity}` : ""}`
        );
        const bimg = getAbsoluteImageUrl(b.image);
        if (bimg) lines.push(bimg);
      });
    }
    lines.push("");
  });

  lines.push(
    deliveryFee > 0 ? `تكلفة التوصيل: ${money(deliveryFee)}` : "تكلفة التوصيل: مجانًا"
  );
  lines.push(`إجمالي الطلب: ${money(grandTotal)}`);

  if (notes.trim()) {
    lines.push("");
    lines.push("ملاحظات العميل:");
    lines.push(notes.trim());
  }

  lines.push("");
  lines.push("شكراً لكم.");
  return lines.join("\n");
}

export default function CartPage() {
  const { items, total, count, updateQuantity, removeItem, clear, keyOf } =
    useCart();
  const router = useRouter();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethod>("office");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // توصيل مجاني إذا كانت كل المنتجات عليها العرض (لكل وجهة على حدة)
  const allFreeOffice = items.length > 0 && items.every((i) => i.freeDelivery);
  const allFreeHome = items.length > 0 && items.every((i) => i.freeDeliveryHome);
  const officeFee = allFreeOffice ? 0 : DELIVERY_OFFICE_FEE;
  const homeFee = allFreeHome ? 0 : DELIVERY_HOME_FEE;
  const deliveryFee = deliveryMethod === "home" ? homeFee : officeFee;
  const grandTotal = total + deliveryFee;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // 1) التحقق من اكتمال البيانات المطلوبة قبل أي شيء
    if (!phone.trim() || !address.trim()) {
      setError("الرجاء إدخال رقم الهاتف والعنوان");
      return;
    }

    setSubmitting(true);
    try {
      // 2) حفظ الطلب في قاعدة البيانات بالطريقة الحالية
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone,
          address,
          notes,
          deliveryMethod,
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
            selectedOptions: i.selectedOptions,
            ...(i.boxItems?.length ? { boxItems: i.boxItems } : {}),
          })),
        }),
      });
      const data = await res.json();
      // 3) لا نفتح واتساب إذا فشل الحفظ — نُظهر الخطأ ونُبقي السلة كما هي
      if (!res.ok) throw new Error(data.error || "حدث خطأ أثناء حفظ الطلب");

      // 4) بعد نجاح الحفظ فقط: نجهّز رسالة واتساب من بيانات الطلب المُعادة من الخادم
      //    (أسعار وإجماليات موثوقة)، مع الاسم والملاحظات من النموذج.
      const order = data.order || null;
      const orderItems: MessageItem[] = Array.isArray(order?.items)
        ? order.items
        : items;
      const orderNo = String(order?.id || data.orderId || "")
        .replace(/^ord_/, "")
        .toUpperCase();
      const msgDeliveryFee =
        typeof order?.deliveryFee === "number" ? order.deliveryFee : deliveryFee;
      const msgTotal =
        typeof order?.total === "number" ? order.total : grandTotal;
      const message = buildWhatsAppMessage({
        orderNo,
        name,
        phone,
        address,
        items: orderItems,
        deliveryFee: msgDeliveryFee,
        grandTotal: msgTotal,
        notes,
      });

      if (WHATSAPP_NUMBER) {
        const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
          message
        )}`;
        // نُفرّغ السلة بعد التأكد من نجاح الحفظ وقبل مغادرة الصفحة مباشرة
        clear();
        try {
          localStorage.removeItem(CART_STORAGE_KEY);
        } catch {
          /* ignore */
        }
        // فتح محادثة واتساب مع الرسالة جاهزة (بدون إرسال تلقائي) — يفتح التطبيق على الجوال
        window.location.href = whatsappUrl;
      } else {
        // لا يوجد رقم متجر مهيّأ — نكمل بالسلوك القديم (صفحة نجاح الطلب)
        clear();
        router.push(`/order-success?id=${data.orderId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "حدث خطأ");
      setSubmitting(false);
    }
  };

  if (count === 0) {
    return (
      <div className="container-app py-20">
        <div className="mx-auto flex max-w-md flex-col items-center text-center">
          <div className="grid h-20 w-20 place-items-center rounded-full border border-navy-950/10 bg-navy-50">
            <BagIcon className="h-9 w-9 text-navy-300" />
          </div>
          <h1 className="mt-6 font-display text-2xl font-bold text-navy-950">
            سلة الطلب فارغة
          </h1>
          <p className="mt-2 text-navy-500">
            لم تقم بإضافة أي منتجات بعد. تصفّح تشكيلتنا الفاخرة وابدأ طلبك.
          </p>
          <Link href="/products" className="btn-gold mt-6 !px-7">
            تصفّح المنتجات
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container-app py-8">
      <h1 className="font-display text-3xl font-bold text-navy-950">سلة الطلب</h1>
      <p className="mt-1 text-sm text-navy-500">{count} منتج في سلتك</p>

      <div className="mt-8 grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => {
            const key = keyOf(item);
            return (
              <div
                key={key}
                className="card flex gap-4 p-3 sm:p-4"
              >
                <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl bg-navy-50">
                  {item.image && (
                    <Image
                      src={item.image}
                      alt={item.name}
                      fill
                      sizes="96px"
                      className="object-cover"
                    />
                  )}
                </div>
                <div className="flex flex-1 flex-col">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-navy-950">{item.name}</h3>
                    <button
                      onClick={() => removeItem(key)}
                      className="text-navy-400 hover:text-red-500"
                      aria-label="حذف"
                    >
                      <TrashIcon className="h-5 w-5" />
                    </button>
                  </div>
                  {item.selectedOptions &&
                    Object.keys(item.selectedOptions).length > 0 && (
                      <div className="mt-1 flex flex-wrap gap-2 text-xs text-navy-600">
                        {Object.entries(item.selectedOptions).map(([k, v]) => (
                          <span key={k} className="rounded bg-navy-50 px-2 py-0.5">
                            {k}: {v}
                          </span>
                        ))}
                      </div>
                    )}
                  {item.boxItems && item.boxItems.length > 0 && (
                    <div className="mt-1.5 rounded-lg bg-blue-50/60 px-2.5 py-1.5">
                      <span className="text-[11px] font-bold text-blue-700">
                        محتويات البوكس:
                      </span>
                      <ul className="mt-0.5 space-y-0.5 text-xs text-navy-600">
                        {item.boxItems.map((b, bi) => (
                          <li key={`${b.productId}-${bi}`}>
                            • {b.name}
                            {b.quantity > 1 ? ` ×${b.quantity}` : ""}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                  <div className="mt-auto flex items-center justify-between pt-3">
                    {item.unique ? (
                      <span className="rounded-lg border border-navy-950/15 px-3 py-1.5 text-xs font-medium text-navy-500">
                        قطعة فريدة
                      </span>
                    ) : (
                      <div className="inline-flex items-center rounded-lg border border-navy-950/15">
                        <button
                          onClick={() =>
                            updateQuantity(key, item.quantity - 1)
                          }
                          className="grid h-9 w-9 place-items-center text-navy-700 hover:text-gold-dark"
                          aria-label="نقص"
                        >
                          <MinusIcon className="h-4 w-4" />
                        </button>
                        <span className="w-10 text-center font-bold text-navy-950">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            updateQuantity(key, item.quantity + 1)
                          }
                          className="grid h-9 w-9 place-items-center text-navy-700 hover:text-gold-dark"
                          aria-label="زيادة"
                        >
                          <PlusIcon className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                    <Price
                      value={item.price * item.quantity}
                      className="text-base"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Checkout form / summary */}
        <div className="lg:col-span-1">
          <form
            onSubmit={submit}
            className="card sticky top-20 space-y-4 p-5"
          >
            <h2 className="text-lg font-bold text-navy-950">تأكيد الطلب</h2>

            {/* اختيار طريقة التوصيل */}
            <div>
              <label className="label">طريقة التوصيل</label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("office")}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition ${
                    deliveryMethod === "office"
                      ? "border-gold bg-gold/10"
                      : "border-navy-950/15 hover:border-gold/50"
                  }`}
                >
                  <span className="font-medium text-navy-800">
                    التوصيل إلى المكتب
                  </span>
                  {officeFee === 0 ? (
                    <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      مجانًا 🎉
                    </span>
                  ) : (
                    <span className="text-navy-600">
                      {formatPrice(officeFee)} <RiyalIcon />
                    </span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setDeliveryMethod("home")}
                  className={`flex items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition ${
                    deliveryMethod === "home"
                      ? "border-gold bg-gold/10"
                      : "border-navy-950/15 hover:border-gold/50"
                  }`}
                >
                  <span className="font-medium text-navy-800">
                    التوصيل إلى المنزل
                  </span>
                  {homeFee === 0 ? (
                    <span className="rounded-full bg-blue-600 px-2.5 py-0.5 text-xs font-bold text-white">
                      مجانًا 🎉
                    </span>
                  ) : (
                    <span className="text-navy-600">
                      {formatPrice(DELIVERY_HOME_FEE)} <RiyalIcon />
                    </span>
                  )}
                </button>
              </div>
              {(allFreeOffice || allFreeHome) && (
                <p className="mt-2 rounded-lg bg-blue-600/10 px-3 py-2 text-xs font-medium text-blue-700">
                  🎉 عرض: التوصيل مجاني
                  {allFreeOffice && allFreeHome
                    ? " إلى المكتب والمنزل"
                    : allFreeOffice
                    ? " إلى المكتب"
                    : " إلى المنزل"}{" "}
                  على هذا الطلب!
                </p>
              )}
            </div>

            <div className="space-y-3 border-y border-navy-950/10 py-4 text-sm">
              <div className="flex items-center justify-between text-navy-700">
                <span>الإجمالي الفرعي</span>
                <span>
                  {formatPrice(total)} <RiyalIcon />
                </span>
              </div>
              <div className="flex items-center justify-between text-navy-700">
                <span>التوصيل</span>
                {deliveryFee === 0 ? (
                  <span className="font-bold text-blue-700">مجانًا</span>
                ) : (
                  <span>
                    {formatPrice(deliveryFee)} <RiyalIcon />
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between text-base font-bold text-navy-950">
                <span>المجموع</span>
                <span className="gold-text text-lg">
                  {formatPrice(grandTotal)} <RiyalIcon />
                </span>
              </div>
            </div>

            <div>
              <label className="label">الاسم (اختياري)</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="اسمك الكريم"
                className="input"
              />
            </div>

            <div>
              <label className="label">رقم الهاتف *</label>
              <div className="relative">
                <PhoneIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  type="tel"
                  inputMode="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="مثال: 9XXXXXXX"
                  className="input !pr-9"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">الموقع / العنوان *</label>
              <div className="relative">
                <PinIcon className="pointer-events-none absolute right-3 top-3 h-4 w-4 text-navy-400" />
                <textarea
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="المنطقة، الولاية، وصف الموقع"
                  rows={3}
                  className="input !pr-9 resize-none"
                  required
                />
              </div>
            </div>

            <div>
              <label className="label">ملاحظات (اختياري)</label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="أي تفاصيل إضافية..."
                rows={2}
                className="input resize-none"
              />
            </div>

            {error && (
              <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-600">
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold w-full !py-3.5 text-base disabled:opacity-70"
            >
              {submitting ? (
                "جاري تأكيد الطلب..."
              ) : (
                <>
                  <CheckIcon className="h-5 w-5" /> تأكيد الطلب
                </>
              )}
            </button>
            <p className="text-center text-xs text-navy-400">
              عند التأكيد ستُفتح محادثة واتساب مع المتجر والرسالة جاهزة — اضغط إرسال
              لإتمام طلبك.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}
