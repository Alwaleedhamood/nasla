import Link from "next/link";
import { readDb } from "@/lib/db";
import { ORDER_STATUS_LABELS } from "@/lib/types";
import { formatPrice, formatDate } from "@/lib/format";
import { RiyalIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AdminDashboard() {
  const db = await readDb();
  const newOrders = db.orders.filter((o) => o.status === "new").length;
  const revenue = db.orders
    .filter((o) => o.status !== "cancelled")
    .reduce((sum, o) => sum + o.total, 0);
  const recent = [...db.orders]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  const stats = [
    { label: "الطلبات الجديدة", value: newOrders, href: "/admin/orders", accent: true },
    { label: "إجمالي الطلبات", value: db.orders.length, href: "/admin/orders" },
    { label: "المنتجات", value: db.products.length, href: "/admin/products" },
    { label: "الأقسام", value: db.categories.length, href: "/admin/categories" },
  ];

  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-white">
        لوحة المعلومات
      </h1>
      <p className="mt-1 text-sm text-navy-500">نظرة عامة على متجر نصلة</p>

      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`card p-5 transition hover:border-gold/30 ${
              s.accent ? "ring-1 ring-gold/30" : ""
            }`}
          >
            <div className="text-3xl font-bold text-navy-950">{s.value}</div>
            <div className="mt-1 text-sm text-navy-500">{s.label}</div>
          </Link>
        ))}
      </div>

      <div className="mt-4 card p-5">
        <div className="text-sm text-navy-500">إجمالي المبيعات (دون الملغية)</div>
        <div className="mt-1 text-2xl font-bold gold-text">
          {formatPrice(revenue)} <RiyalIcon />
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-bold text-navy-950">أحدث الطلبات</h2>
          <Link href="/admin/orders" className="text-sm text-gold-dark hover:underline">
            عرض الكل
          </Link>
        </div>
        {recent.length === 0 ? (
          <div className="card p-8 text-center text-navy-400">
            لا توجد طلبات بعد
          </div>
        ) : (
          <div className="card divide-y divide-white/5 overflow-hidden">
            {recent.map((o) => (
              <div
                key={o.id}
                className="flex flex-wrap items-center justify-between gap-2 p-4"
              >
                <div>
                  <div className="font-semibold text-navy-950">{o.phone}</div>
                  <div className="text-xs text-navy-400">
                    {formatDate(o.createdAt)} • {o.items.length} منتج
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold text-gold-dark">
                    {formatPrice(o.total)} <RiyalIcon />
                  </span>
                  <span className="badge bg-navy-50 text-navy-700">
                    {ORDER_STATUS_LABELS[o.status]}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
