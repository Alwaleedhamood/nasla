"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { Category } from "@/lib/types";
import { apiFetch } from "@/lib/adminClient";
import Modal from "@/components/admin/Modal";
import ImageUploader from "@/components/admin/ImageUploader";
import { EditIcon, PlusIcon, TrashIcon } from "@/components/icons";

interface Form {
  name: string;
  slug: string;
  description: string;
  image: string;
  freeDelivery: boolean;
  freeDeliveryHome: boolean;
}

const empty: Form = {
  name: "",
  slug: "",
  description: "",
  image: "",
  freeDelivery: false,
  freeDeliveryHome: false,
};

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [form, setForm] = useState<Form>(empty);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = async () => {
    setLoading(true);
    const data = await apiFetch<Category[]>("/api/categories");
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

  const openEdit = (c: Category) => {
    setEditing(c);
    setForm({
      name: c.name,
      slug: c.slug,
      description: c.description || "",
      image: c.image || "",
      freeDelivery: !!c.freeDelivery,
      freeDeliveryHome: !!c.freeDeliveryHome,
    });
    setError("");
    setOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("اسم القسم مطلوب");
      return;
    }
    setSaving(true);
    setError("");
    try {
      if (editing) {
        await apiFetch(`/api/categories/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(form),
        });
      } else {
        await apiFetch("/api/categories", {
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

  const remove = async (c: Category) => {
    if (!confirm(`حذف القسم "${c.name}"؟ سيتم حذف منتجاته أيضًا.`)) return;
    await apiFetch(`/api/categories/${c.id}`, { method: "DELETE" });
    await load();
  };

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-950">الأقسام</h1>
          <p className="mt-1 text-sm text-navy-500">إدارة أقسام المتجر</p>
        </div>
        <button onClick={openAdd} className="btn-gold">
          <PlusIcon className="h-5 w-5" /> إضافة قسم
        </button>
      </div>

      {loading ? (
        <div className="card p-10 text-center text-navy-400">جارٍ التحميل...</div>
      ) : items.length === 0 ? (
        <div className="card p-10 text-center text-navy-400">لا توجد أقسام</div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((c) => (
            <div key={c.id} className="card overflow-hidden">
              <div className="relative aspect-video bg-navy-50">
                {c.image && (
                  <Image src={c.image} alt={c.name} fill sizes="33vw" className="object-cover" />
                )}
              </div>
              <div className="p-4">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-navy-950">{c.name}</h3>
                  {c.freeDelivery && (
                    <span className="badge bg-green-600 px-2 py-0.5 text-[10px] text-white">
                      مكتب مجاني
                    </span>
                  )}
                  {c.freeDeliveryHome && (
                    <span className="badge bg-green-700 px-2 py-0.5 text-[10px] text-white">
                      منزل مجاني
                    </span>
                  )}
                </div>
                <p className="text-xs text-navy-400">/{c.slug}</p>
                {c.description && (
                  <p className="mt-1 line-clamp-2 text-sm text-navy-500">
                    {c.description}
                  </p>
                )}
                <div className="mt-3 flex gap-2">
                  <button onClick={() => openEdit(c)} className="btn-outline flex-1 !py-2 text-sm">
                    <EditIcon className="h-4 w-4" /> تعديل
                  </button>
                  <button
                    onClick={() => remove(c)}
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
        title={editing ? "تعديل القسم" : "إضافة قسم"}
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label">اسم القسم *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
              required
            />
          </div>
          <div>
            <label className="label">المعرّف (slug) - إنجليزي</label>
            <input
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
              className="input"
              placeholder="kuma"
              dir="ltr"
            />
          </div>
          <div>
            <label className="label">الوصف</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input resize-none"
              rows={2}
            />
          </div>
          <div>
            <label className="label">صورة القسم</label>
            <ImageUploader
              value={form.image ? [form.image] : []}
              onChange={(urls) => setForm({ ...form, image: urls[0] || "" })}
              multiple={false}
            />
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 rounded-xl border border-gold/30 bg-gold/5 p-3 text-sm font-medium text-navy-800">
              <input
                type="checkbox"
                checked={form.freeDelivery}
                onChange={(e) =>
                  setForm({ ...form, freeDelivery: e.target.checked })
                }
                className="h-4 w-4 accent-gold"
              />
              توصيل مجاني إلى المكتب لكل منتجات هذا القسم 🎉
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-green-600/30 bg-green-600/5 p-3 text-sm font-medium text-navy-800">
              <input
                type="checkbox"
                checked={form.freeDeliveryHome}
                onChange={(e) =>
                  setForm({ ...form, freeDeliveryHome: e.target.checked })
                }
                className="h-4 w-4 accent-green-600"
              />
              توصيل مجاني إلى المنزل لكل منتجات هذا القسم 🎉
            </label>
          </div>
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
