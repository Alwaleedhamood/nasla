"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Ad } from "@/lib/types";
import { apiFetch } from "@/lib/adminClient";
import Modal from "@/components/admin/Modal";
import ImageUploader from "@/components/admin/ImageUploader";
import { EditIcon, PlusIcon, TrashIcon } from "@/components/icons";

interface Form {
  title: string;
  subtitle: string;
  badge: string;
  link: string;
  image: string;
  active: boolean;
}

const empty: Form = {
  title: "",
  subtitle: "",
  badge: "",
  link: "",
  image: "",
  active: true,
};

export default function AdminAdsPage() {
  const [items, setItems] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Ad | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    const data = await apiFetch<Ad[]>("/api/ads");
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(empty);
    setError("");
    setOpen(true);
  };

  const openEdit = (a: Ad) => {
    setEditing(a);
    setForm({
      title: a.title,
      subtitle: a.subtitle || "",
      badge: a.badge || "",
      link: a.link || "",
      image: a.image || "",
      active: a.active,
    });
    setError("");
    setOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("العنوان مطلوب");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await apiFetch(`/api/ads/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/api/ads", {
          method: "POST",
          body: JSON.stringify(form),
        });
      }
      setOpen(false);
      await load();
    } catch (err) {
      setError(err instanceof Error ? err.message : "خطأ");
    } finally {
      setSaving(false);
    }
  };

  const toggleActive = async (a: Ad) => {
    await apiFetch(`/api/ads/${a.id}`, {
      method: "PUT",
      body: JSON.stringify({ active: !a.active }),
    });
    await load();
  };

  const remove = async (a: Ad) => {
    if (!confirm(`حذف الإعلان "${a.title}"؟`)) return;
    await apiFetch(`/api/ads/${a.id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-950">
            الإعلانات والعروض
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            بطاقات تظهر في الصفحة الرئيسية
          </p>
        </div>
        <button onClick={openAdd} className="btn-gold">
          <PlusIcon className="h-5 w-5" /> إضافة إعلان
        </button>
      </div>

      {loading ? (
        <div className="card p-10 text-center text-navy-400">جارٍ التحميل...</div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center text-navy-400">لا توجد إعلانات</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {items.map((a) => (
            <div key={a.id} className="card overflow-hidden">
              <div className="relative aspect-video bg-navy-50">
                {a.image && (
                  <Image src={a.image} alt={a.title} fill sizes="50vw" className="object-cover" />
                )}
                {a.badge && (
                  <span className="badge absolute right-2 top-2 bg-gold text-white">
                    {a.badge}
                  </span>
                )}
                <span
                  className={`badge absolute left-2 top-2 ${
                    a.active ? "bg-green-500/80 text-white" : "bg-navy-950/80 text-navy-200"
                  }`}
                >
                  {a.active ? "نشط" : "متوقف"}
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-semibold text-navy-950">{a.title}</h3>
                {a.subtitle && (
                  <p className="mt-0.5 line-clamp-1 text-sm text-navy-500">
                    {a.subtitle}
                  </p>
                )}
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => toggleActive(a)}
                    className="btn-dark flex-1 !py-2 text-sm"
                  >
                    {a.active ? "إيقاف" : "تفعيل"}
                  </button>
                  <button onClick={() => openEdit(a)} className="btn-outline !py-2 !px-3">
                    <EditIcon className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => remove(a)}
                    className="btn !py-2 !px-3 border border-red-400/40 text-red-600 hover:bg-red-500/10"
                  >
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "تعديل الإعلان" : "إضافة إعلان"}
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label">العنوان *</label>
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="input"
              required
            />
          </div>
          <div>
            <label className="label">العنوان الفرعي</label>
            <input
              value={form.subtitle}
              onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
              className="input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">الشارة (Badge)</label>
              <input
                value={form.badge}
                onChange={(e) => setForm({ ...form, badge: e.target.value })}
                className="input"
                placeholder="عرض خاص"
              />
            </div>
            <div>
              <label className="label">الرابط</label>
              <input
                value={form.link}
                onChange={(e) => setForm({ ...form, link: e.target.value })}
                className="input"
                placeholder="/products?category=watches"
                dir="ltr"
              />
            </div>
          </div>
          <div>
            <label className="label">صورة الإعلان</label>
            <ImageUploader
              value={form.image ? [form.image] : []}
              onChange={(urls) => setForm({ ...form, image: urls[0] || "" })}
              multiple={false}
            />
          </div>
          <label className="flex items-center gap-2 text-sm text-navy-700">
            <input
              type="checkbox"
              checked={form.active}
              onChange={(e) => setForm({ ...form, active: e.target.checked })}
              className="h-4 w-4 accent-gold"
            />
            نشط (يظهر في الصفحة الرئيسية)
          </label>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="flex gap-2 pt-2">
            <button type="submit" disabled={saving} className="btn-gold flex-1">
              {saving ? "جارٍ الحفظ..." : "حفظ"}
            </button>
            <button type="button" onClick={() => setOpen(false)} className="btn-dark">
              إلغاء
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
