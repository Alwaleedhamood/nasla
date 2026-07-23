"use client";

import { useEffect, useState } from "react";
import { Order, OrderStatus, ORDER_STATUS_LABELS } from "@/lib/types";
import { apiFetch } from "@/lib/adminClient";
import { CURRENCY, formatPrice, formatDate } from "@/lib/format";
import { DELIVERY_LABELS } from "@/lib/constants";
import { RiyalIcon, TrashIcon } from "@/components/icons";

const STATUSES: OrderStatus[] = ["new", "processing", "completed", "cancelled"];

const STATUS_STYLES: Record<OrderStatus, string> = {
  new: "bg-blue-500/15 text-blue-700",
  processing: "bg-amber-500/20 text-amber-700",
  completed: "bg-blue-500/15 text-blue-700",
  cancelled: "bg-red-500/15 text-red-600",
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<OrderStatus | "all">("all");

  const load = async () => {
    setLoading(true);
    const data = await apiFetch<Order[]>("/api/orders");
    setOrders(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const changeStatus = async (id: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === id ? { ...o, status } : o))
    );
    await apiFetch(`/api/orders/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
  };

  const remove = async (id: string) => {
    if (!confirm("حذف هذا الطلب؟")) return;
    await apiFetch(`/api/orders/${id}`, { method: "DELETE" });
    await load();
  };

  const visible =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div>
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-navy-950">الطلبات</h1>
        <p className="mt-1 text-sm text-navy-500">
          متابعة الطلبات الواردة وتحديث حالتها
        </p>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`badge border ${
            filter === "all"
              ? "border-gold bg-gold text-white"
              : "border-navy-950/15 text-navy-700"
          }`}
        >
          الكل ({orders.length})
        </button>
        {STATUSES.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`badge border ${
              filter === s
                ? "border-gold bg-gold text-white"
                : "border-navy-950/15 text-navy-700"
            }`}
          >
            {ORDER_STATUS_LABELS[s]} (
            {orders.filter((o) => o.status === s).length})
          </button>
        ))}
      </div>

      {loading ? (
        <div className="card p-10 text-center text-navy-400">جارٍ التحميل...</div>
      ) : visible.length === 0 ? (
        <div className="card p-10 text-center text-navy-400">لا توجد طلبات</div>
      ) : (
        <div className="space-y-4">
          {visible.map((o) => (
            <div key={o.id} className="card p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-navy-950">{o.phone}</span>
                    <span className={`badge ${STATUS_STYLES[o.status]}`}>
                      {ORDER_STATUS_LABELS[o.status]}
                    </span>
                  </div>
                  <div className="mt-1 text-xs text-navy-400">
                    {formatDate(o.createdAt)} • رقم: {o.id}
                  </div>
                </div>
                <div className="text-left">
                  <div className="text-lg font-bold gold-text">
                    {formatPrice(o.total)} <RiyalIcon />
                  </div>
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-navy-50 p-3 text-sm">
                <div className="text-navy-700">
                  <span className="text-navy-400">العنوان: </span>
                  {o.address}
                </div>
                {o.deliveryMethod && (
                  <div className="mt-1 text-navy-700">
                    <span className="text-navy-400">التوصيل: </span>
                    {DELIVERY_LABELS[o.deliveryMethod]} —{" "}
                    {o.deliveryFee === 0
                      ? "مجانًا"
                      : `${formatPrice(o.deliveryFee || 0)} ${CURRENCY}`}
                  </div>
                )}
                {o.notes && (
                  <div className="mt-1 text-navy-700">
                    <span className="text-navy-400">ملاحظات: </span>
                    {o.notes}
                  </div>
                )}
              </div>

              <div className="mt-3 divide-y divide-navy-950/10 rounded-xl border border-navy-950/10">
                {o.items.map((it, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-2 p-2.5 text-sm"
                  >
                    <div className="text-navy-700">
                      {it.name}
                      {it.selectedOptions &&
                        Object.keys(it.selectedOptions).length > 0 && (
                          <span className="mr-2 text-xs text-navy-400">
                            (
                            {Object.entries(it.selectedOptions)
                              .map(([k, v]) => `${k}: ${v}`)
                              .join("، ")}
                            )
                          </span>
                        )}
                      {it.boxItems && it.boxItems.length > 0 && (
                        <ul className="mt-1 space-y-0.5 text-xs text-navy-500">
                          {it.boxItems.map((b, bi) => (
                            <li key={`${b.productId}-${bi}`}>
                              • {b.name}
                              {b.quantity > 1 ? ` ×${b.quantity}` : ""}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                    <div className="whitespace-nowrap text-navy-500">
                      {it.quantity} × {formatPrice(it.price)} <RiyalIcon />
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs text-navy-400">تغيير الحالة:</span>
                  {STATUSES.map((s) => (
                    <button
                      key={s}
                      onClick={() => changeStatus(o.id, s)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                        o.status === s
                          ? "bg-gold text-white"
                          : "border border-navy-950/15 text-navy-700 hover:border-gold/40"
                      }`}
                    >
                      {ORDER_STATUS_LABELS[s]}
                    </button>
                  ))}
                </div>
                <button
                  onClick={() => remove(o.id)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-red-400/40 text-red-600 hover:bg-red-500/10"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
