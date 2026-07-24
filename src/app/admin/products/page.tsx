"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import {
  BoxContentType,
  BoxItem,
  BoxPriceType,
  Category,
  MusarType,
  Product,
  ProductOption,
} from "@/lib/types";
import {
  KUMA_CATEGORY_SLUG,
  KUMA_SIZES,
  CANES_CATEGORY_SLUG,
  MUSAR_CATEGORY_SLUG,
  BOSKAT_CATEGORY_SLUG,
  DEFAULT_DESCRIPTIONS,
} from "@/lib/constants";
import { apiFetch } from "@/lib/adminClient";
import { CURRENCY, formatPrice } from "@/lib/format";
import Modal from "@/components/admin/Modal";
import ImageUploader from "@/components/admin/ImageUploader";
import {
  EditIcon,
  PlusIcon,
  MinusIcon,
  CheckIcon,
  TrashIcon,
  SearchIcon,
  RiyalIcon,
} from "@/components/icons";

interface OptionDraft {
  name: string;
  values: string; // comma separated
}

// مسودة خيار البوكس بسعر إضافي (السعر كنص أثناء التحرير)
interface BoxOptionChoiceDraft {
  label: string;
  price: string;
}
interface BoxOptionDraft {
  name: string;
  choices: BoxOptionChoiceDraft[];
}

interface VariantDraft {
  label: string;
  image: string;
}

interface Form {
  name: string;
  categoryId: string;
  price: string;
  oldPrice: string;
  shortDescription: string;
  description: string;
  images: string[];
  options: OptionDraft[];
  size: string;
  musarType: string;
  boxPrice: string;
  variants: VariantDraft[];
  boxItems: BoxItem[];
  boxContentType: BoxContentType;
  boxPriceType: BoxPriceType;
  boxOptions: BoxOptionDraft[];
  freeDelivery: boolean;
  freeDeliveryHome: boolean;
  featured: boolean;
  inStock: boolean;
}

const emptyForm: Form = {
  name: "",
  categoryId: "",
  price: "",
  oldPrice: "",
  shortDescription: "",
  description: "",
  images: [],
  options: [],
  size: "",
  musarType: "",
  boxPrice: "",
  variants: [],
  boxItems: [],
  boxContentType: "fixed",
  boxPriceType: "fixed",
  boxOptions: [],
  freeDelivery: false,
  freeDeliveryHome: false,
  featured: false,
  inStock: true,
};

// نصوص الوصف الافتراضية لكل الأقسام (لتحديد ما إذا كان النص افتراضيًا قابلًا للاستبدال)
const ALL_DEFAULT_TEXTS = new Set(
  Object.values(DEFAULT_DESCRIPTIONS).flatMap((d) => [
    d.shortDescription,
    d.description,
  ])
);
const isReplaceableText = (v: string) =>
  !v.trim() || ALL_DEFAULT_TEXTS.has(v.trim());

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState<Form>(emptyForm);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [filterCat, setFilterCat] = useState("");
  const [filterType, setFilterType] = useState("");
  const [filterSize, setFilterSize] = useState("");
  const [searchText, setSearchText] = useState("");
  const [boxSearch, setBoxSearch] = useState("");
  const [musarTypes, setMusarTypes] = useState<MusarType[]>([]);
  const [newTypeName, setNewTypeName] = useState("");
  const [newTypePrice, setNewTypePrice] = useState("");
  const [newTypeOldPrice, setNewTypeOldPrice] = useState("");
  const [typeBusy, setTypeBusy] = useState(false);
  const [editingType, setEditingType] = useState<{
    originalName: string;
    name: string;
    price: string;
    oldPrice: string;
  } | null>(null);

  const catMap = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  // الأنواع المُدارة + أي نوع موجود في منتج لكنه غير مُدرج (حتى لا يختفي من النموذج)
  const musarTypeOptions = useMemo(() => {
    const fromProducts = products
      .filter(
        (p) =>
          categories.find((c) => c.id === p.categoryId)?.slug ===
          MUSAR_CATEGORY_SLUG
      )
      .map((p) => p.musarType)
      .filter((t): t is string => !!t);
    return Array.from(
      new Set([...musarTypes.map((t) => t.name), ...fromProducts])
    );
  }, [musarTypes, products, categories]);

  const load = async () => {
    setLoading(true);
    const [p, c, mt] = await Promise.all([
      apiFetch<Product[]>("/api/products"),
      apiFetch<Category[]>("/api/categories"),
      apiFetch<MusarType[]>("/api/musar-types"),
    ]);
    setProducts(p);
    setCategories(c);
    setMusarTypes(mt);
    setLoading(false);
  };

  const addMusarType = async () => {
    const name = newTypeName.trim();
    if (!name || !newTypePrice) return;
    setTypeBusy(true);
    try {
      const updated = await apiFetch<MusarType[]>("/api/musar-types", {
        method: "POST",
        body: JSON.stringify({
          name,
          price: Number(newTypePrice),
          oldPrice: newTypeOldPrice ? Number(newTypeOldPrice) : undefined,
        }),
      });
      setMusarTypes(updated);
      setNewTypeName("");
      setNewTypePrice("");
      setNewTypeOldPrice("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "تعذّر إضافة النوع");
    } finally {
      setTypeBusy(false);
    }
  };

  const startEditType = (t: MusarType) =>
    setEditingType({
      originalName: t.name,
      name: t.name,
      price: String(t.price),
      oldPrice: t.oldPrice ? String(t.oldPrice) : "",
    });

  const saveEditType = async () => {
    if (!editingType) return;
    const { originalName, name, price, oldPrice } = editingType;
    if (!name.trim() || !price) return;
    setTypeBusy(true);
    try {
      const updated = await apiFetch<MusarType[]>("/api/musar-types", {
        method: "PUT",
        body: JSON.stringify({
          oldName: originalName,
          newName: name.trim(),
          price: Number(price),
          oldPrice: oldPrice ? Number(oldPrice) : "",
        }),
      });
      setMusarTypes(updated);
      if (filterType === originalName) setFilterType(name.trim());
      setEditingType(null);
      await load();
    } catch (err) {
      alert(err instanceof Error ? err.message : "تعذّر التعديل");
    } finally {
      setTypeBusy(false);
    }
  };

  const deleteMusarType = async (name: string) => {
    const count = products.filter((p) => p.musarType === name).length;
    if (
      !confirm(
        count
          ? `حذف النوع "${name}"؟ يوجد ${count} منتج مرتبط به (لن يُحذف المنتج لكنه لن يظهر تحت هذا النوع).`
          : `حذف النوع "${name}"؟`
      )
    )
      return;
    setTypeBusy(true);
    try {
      const updated = await apiFetch<MusarType[]>("/api/musar-types", {
        method: "DELETE",
        body: JSON.stringify({ name }),
      });
      setMusarTypes(updated);
      if (filterType === name) setFilterType("");
    } catch (err) {
      alert(err instanceof Error ? err.message : "تعذّر الحذف");
    } finally {
      setTypeBusy(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setEditing(null);
    // إن كان هناك فلتر قسم مفعّل، نبدأ به ونحترم النوع المختار (للمصار)
    const presetCat =
      categories.find((c) => c.id === filterCat) || categories[0];
    const isKuma = presetCat?.slug === KUMA_CATEGORY_SLUG;
    const isMusar = presetCat?.slug === MUSAR_CATEGORY_SLUG;
    const defaults = presetCat
      ? DEFAULT_DESCRIPTIONS[presetCat.slug]
      : undefined;
    setForm({
      ...emptyForm,
      categoryId: presetCat?.id || "",
      size: isKuma ? filterSize || KUMA_SIZES[0] : "",
      musarType: isMusar ? filterType || musarTypes[0]?.name || "" : "",
      variants: isMusar ? [{ label: "", image: "" }] : [],
      freeDelivery: isMusar, // المصار توصيل مجاني افتراضيًا
      freeDeliveryHome: false,
      shortDescription: defaults?.shortDescription || "",
      description: defaults?.description || "",
    });
    setError("");
    setOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      categoryId: p.categoryId,
      price: String(p.price),
      oldPrice: p.oldPrice ? String(p.oldPrice) : "",
      shortDescription: p.shortDescription || "",
      description: p.description || "",
      images: p.images || [],
      options: (p.options || []).map((o) => ({
        name: o.name,
        values: o.values.join("، "),
      })),
      size: p.size || "",
      musarType: p.musarType || "",
      boxPrice: p.boxPrice ? String(p.boxPrice) : "",
      variants:
        (p.variants || []).length > 0
          ? (p.variants || []).map((v) => ({ label: v.label, image: v.image }))
          : categories.find((c) => c.id === p.categoryId)?.slug ===
            MUSAR_CATEGORY_SLUG
          ? [{ label: "", image: "" }]
          : [],
      boxItems: (p.boxItems || []).map((b) => ({
        productId: b.productId,
        quantity: b.quantity,
      })),
      boxContentType: p.boxContentType || "fixed",
      boxPriceType: p.boxPriceType || "fixed",
      boxOptions: (p.boxOptions || []).map((o) => ({
        name: o.name,
        choices: (o.choices || []).map((c) => ({
          label: c.label,
          price: c.price ? String(c.price) : "",
        })),
      })),
      freeDelivery: !!p.freeDelivery,
      freeDeliveryHome: !!p.freeDeliveryHome,
      featured: !!p.featured,
      inStock: p.inStock !== false,
    });
    setError("");
    setOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const cat = categories.find((c) => c.id === form.categoryId);
    const isKuma = cat?.slug === KUMA_CATEGORY_SLUG;
    const isCanes = cat?.slug === CANES_CATEGORY_SLUG;
    const isMusar = cat?.slug === MUSAR_CATEGORY_SLUG;
    const isBoskat = cat?.slug === BOSKAT_CATEGORY_SLUG;
    // للمصار السعر يأتي من النوع
    const musarTypeObj = isMusar
      ? musarTypes.find((t) => t.name === form.musarType)
      : undefined;
    if (!form.name.trim() || !form.categoryId) {
      setError("الاسم والقسم حقول مطلوبة");
      return;
    }
    if (isMusar) {
      if (!form.musarType || !musarTypeObj) {
        setError("اختر نوع المصار (وله سعر محدد)");
        return;
      }
    } else if (!form.price) {
      setError("السعر حقل مطلوب");
      return;
    }
    if (isBoskat) {
      if (form.boxItems.length < 1) {
        setError("أضف محتويات البوكس (منتجًا واحدًا على الأقل)");
        return;
      }
      if (form.boxContentType === "choice" && form.boxItems.length < 2) {
        setError("للاختيار: أضف منتجين على الأقل ليختار العميل بينهما");
        return;
      }
    }
    setSaving(true);
    setError("");
    const variants = isMusar
      ? form.variants
          .map((v, i) => ({
            label: v.label.trim() || `شكل ${i + 1}`,
            image: v.image,
          }))
          .filter((v) => v.image)
      : [];
    const options: ProductOption[] = isKuma
      ? []
      : form.options
          .filter((o) => o.name.trim() && o.values.trim())
          .map((o) => ({
            name: o.name.trim(),
            values: o.values
              .split(/[,،]/)
              .map((v) => v.trim())
              .filter(Boolean),
          }));
    const payload = {
      name: form.name,
      categoryId: form.categoryId,
      price: isMusar ? musarTypeObj!.price : Number(form.price),
      oldPrice: isMusar
        ? musarTypeObj!.oldPrice
        : form.oldPrice
        ? Number(form.oldPrice)
        : undefined,
      shortDescription: form.shortDescription,
      description: form.description,
      images:
        isMusar && form.images.length === 0 && variants.length
          ? [variants[0].image]
          : form.images,
      options,
      size: isKuma ? form.size || undefined : undefined,
      musarType: isMusar ? form.musarType || undefined : undefined,
      boxPrice: isCanes && form.boxPrice ? Number(form.boxPrice) : undefined,
      variants: isMusar ? variants : undefined,
      boxItems: isBoskat ? form.boxItems : undefined,
      boxContentType: isBoskat ? form.boxContentType : undefined,
      boxPriceType: isBoskat ? form.boxPriceType : undefined,
      boxOptions: isBoskat
        ? form.boxOptions
            .map((o) => ({
              name: o.name.trim(),
              choices: o.choices
                .filter((c) => c.label.trim())
                .map((c) => ({
                  label: c.label.trim(),
                  price: Number(c.price) || 0,
                })),
            }))
            .filter((o) => o.name && o.choices.length)
        : undefined,
      requiredSelectionCount: undefined,
      freeDelivery: form.freeDelivery,
      freeDeliveryHome: form.freeDeliveryHome,
      featured: form.featured,
      inStock: form.inStock,
    };
    try {
      if (editing) {
        await apiFetch(`/api/products/${editing.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
      } else {
        await apiFetch("/api/products", {
          method: "POST",
          body: JSON.stringify(payload),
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

  const remove = async (p: Product) => {
    if (!confirm(`حذف المنتج "${p.name}"؟`)) return;
    await apiFetch(`/api/products/${p.id}`, { method: "DELETE" });
    await load();
  };

  const onCategoryChange = (categoryId: string) => {
    setForm((f) => {
      const cat = categories.find((c) => c.id === categoryId);
      const isKuma = cat?.slug === KUMA_CATEGORY_SLUG;
      const isMusar = cat?.slug === MUSAR_CATEGORY_SLUG;
      const defaults = cat ? DEFAULT_DESCRIPTIONS[cat.slug] : undefined;
      return {
        ...f,
        categoryId,
        size: isKuma ? f.size || KUMA_SIZES[0] : "",
        musarType: isMusar ? f.musarType || musarTypes[0]?.name || "" : "",
        variants:
          isMusar && f.variants.length === 0
            ? [{ label: "", image: "" }]
            : f.variants,
        // عبّئ الوصف الافتراضي للقسم الجديد فقط إذا لم يكتب المستخدم نصًا مخصصًا
        shortDescription: isReplaceableText(f.shortDescription)
          ? defaults?.shortDescription || ""
          : f.shortDescription,
        description: isReplaceableText(f.description)
          ? defaults?.description || ""
          : f.description,
      };
    });
  };

  const addOption = () =>
    setForm((f) => ({ ...f, options: [...f.options, { name: "", values: "" }] }));
  const updateOption = (i: number, patch: Partial<OptionDraft>) =>
    setForm((f) => ({
      ...f,
      options: f.options.map((o, idx) => (idx === i ? { ...o, ...patch } : o)),
    }));
  const removeOption = (i: number) =>
    setForm((f) => ({ ...f, options: f.options.filter((_, idx) => idx !== i) }));

  const addVariant = () =>
    setForm((f) => ({
      ...f,
      variants: [...f.variants, { label: "", image: "" }],
    }));
  const updateVariant = (i: number, patch: Partial<VariantDraft>) =>
    setForm((f) => ({
      ...f,
      variants: f.variants.map((v, idx) =>
        idx === i ? { ...v, ...patch } : v
      ),
    }));
  const removeVariant = (i: number) =>
    setForm((f) => ({
      ...f,
      variants: f.variants.filter((_, idx) => idx !== i),
    }));

  // ——— محتويات البوكس ———
  const addBoxItem = (productId: string) =>
    setForm((f) =>
      f.boxItems.some((b) => b.productId === productId)
        ? f
        : { ...f, boxItems: [...f.boxItems, { productId, quantity: 1 }] }
    );
  const updateBoxQty = (productId: string, delta: number) =>
    setForm((f) => ({
      ...f,
      boxItems: f.boxItems.map((b) =>
        b.productId === productId
          ? { ...b, quantity: Math.max(1, b.quantity + delta) }
          : b
      ),
    }));
  const removeBoxItem = (productId: string) =>
    setForm((f) => ({
      ...f,
      boxItems: f.boxItems.filter((b) => b.productId !== productId),
    }));
  const clearBoxItems = () => setForm((f) => ({ ...f, boxItems: [] }));

  // ——— خيارات البوكس بسعر إضافي (مثل نوع المصار) ———
  const addBoxOption = () =>
    setForm((f) => ({
      ...f,
      boxOptions: [
        ...f.boxOptions,
        {
          name: "نوع المصار",
          choices: [
            // النوع الأساسي المشمول (مبلغ 0) + خانة لنوع إضافي
            { label: musarTypes[0]?.name || "", price: "0" },
            { label: "", price: "" },
          ],
        },
      ],
    }));
  const removeBoxOption = (oi: number) =>
    setForm((f) => ({
      ...f,
      boxOptions: f.boxOptions.filter((_, idx) => idx !== oi),
    }));
  const updateBoxOptionName = (oi: number, name: string) =>
    setForm((f) => ({
      ...f,
      boxOptions: f.boxOptions.map((o, idx) =>
        idx === oi ? { ...o, name } : o
      ),
    }));
  const addBoxOptionChoice = (oi: number) =>
    setForm((f) => ({
      ...f,
      boxOptions: f.boxOptions.map((o, idx) =>
        idx === oi
          ? { ...o, choices: [...o.choices, { label: "", price: "" }] }
          : o
      ),
    }));
  const updateBoxOptionChoice = (
    oi: number,
    ci: number,
    patch: Partial<BoxOptionChoiceDraft>
  ) =>
    setForm((f) => ({
      ...f,
      boxOptions: f.boxOptions.map((o, idx) =>
        idx === oi
          ? {
              ...o,
              choices: o.choices.map((c, cidx) =>
                cidx === ci ? { ...c, ...patch } : c
              ),
            }
          : o
      ),
    }));
  const removeBoxOptionChoice = (oi: number, ci: number) =>
    setForm((f) => ({
      ...f,
      boxOptions: f.boxOptions.map((o, idx) =>
        idx === oi
          ? { ...o, choices: o.choices.filter((_, cidx) => cidx !== ci) }
          : o
      ),
    }));
  // إضافة كل منتجات قسم دفعة واحدة (مثل: كل الساعات)
  const addCategoryToBox = (categoryId: string) =>
    setForm((f) => {
      const existing = new Set(f.boxItems.map((b) => b.productId));
      const toAdd = products
        .filter((p) => p.categoryId === categoryId && p.id !== editing?.id)
        .filter((p) => !existing.has(p.id))
        .map((p) => ({ productId: p.id, quantity: 1 }));
      return { ...f, boxItems: [...f.boxItems, ...toAdd] };
    });

  const filterCatObj = categories.find((c) => c.id === filterCat);
  const isMusarFilter = filterCatObj?.slug === MUSAR_CATEGORY_SLUG;
  const isKumaFilter = filterCatObj?.slug === KUMA_CATEGORY_SLUG;
  const q = searchText.trim().toLowerCase();
  const visible = products.filter((p) => {
    if (filterCat && p.categoryId !== filterCat) return false;
    if (isMusarFilter && filterType && p.musarType !== filterType) return false;
    if (isKumaFilter && filterSize && p.size !== filterSize) return false;
    if (
      q &&
      !p.name.toLowerCase().includes(q) &&
      !(p.musarType || "").toLowerCase().includes(q) &&
      !(p.size || "").toLowerCase().includes(q)
    )
      return false;
    return true;
  });

  const selectedCat = categories.find((c) => c.id === form.categoryId);
  const isKumaForm = selectedCat?.slug === KUMA_CATEGORY_SLUG;
  const isCanesForm = selectedCat?.slug === CANES_CATEGORY_SLUG;
  const isMusarForm = selectedCat?.slug === MUSAR_CATEGORY_SLUG;
  const isBoskatForm = selectedCat?.slug === BOSKAT_CATEGORY_SLUG;
  const selectedMusarType = isMusarForm
    ? musarTypes.find((t) => t.name === form.musarType)
    : undefined;

  // المنتجات المتاحة للإضافة إلى البوكس (نستبعد البوكسات نفسها والمنتج الجاري تعديله)
  const boskatCatId = categories.find(
    (c) => c.slug === BOSKAT_CATEGORY_SLUG
  )?.id;
  const boxItemProducts = new Map(products.map((p) => [p.id, p]));
  const boxCandidateProducts = useMemo(() => {
    const bq = boxSearch.trim().toLowerCase();
    return products
      .filter((p) => p.categoryId !== boskatCatId && p.id !== editing?.id)
      .filter((p) => (bq ? p.name.toLowerCase().includes(bq) : true));
  }, [products, boskatCatId, editing, boxSearch]);
  // الأقسام (عدا البوسكات والمصار) لأزرار الإضافة السريعة
  // المصار يُدار عبر «خيارات نوع المصار» بالأسفل (نوع أساسي + ترقيات بسعر)، لا كمحتوى مجمّع
  const quickAddCategories = categories.filter(
    (c) =>
      c.slug !== BOSKAT_CATEGORY_SLUG && c.slug !== MUSAR_CATEGORY_SLUG
  );

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-navy-950">المنتجات</h1>
          <p className="mt-1 text-sm text-navy-500">إدارة منتجات المتجر</p>
        </div>
        <button onClick={openAdd} className="btn-gold">
          <PlusIcon className="h-5 w-5" />
          {isMusarFilter && filterType
            ? `إضافة ضمن: ${filterType}`
            : isKumaFilter && filterSize
            ? `إضافة بمقاس: ${filterSize}`
            : "إضافة منتج"}
        </button>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        <button
          onClick={() => {
            setFilterCat("");
            setFilterType("");
            setFilterSize("");
          }}
          className={`badge border ${
            !filterCat ? "border-gold bg-gold text-white" : "border-navy-950/15 text-navy-700"
          }`}
        >
          الكل
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => {
              setFilterCat(c.id);
              setFilterType("");
              setFilterSize("");
            }}
            className={`badge border ${
              filterCat === c.id
                ? "border-gold bg-gold text-white"
                : "border-navy-950/15 text-navy-700"
            }`}
          >
            {c.name}
          </button>
        ))}
      </div>

      {/* إدارة أنواع المصار — تظهر عند اختيار قسم المصار */}
      {isMusarFilter && (
        <div className="mb-4 rounded-xl border border-gold/30 bg-gold/5 p-3">
          <div className="mb-2 text-xs font-semibold text-navy-700">
            أنواع المصار — لكل نوع سعر موحّد يُطبّق على كل منتجاته. اختر نوعًا
            لعرض/إضافة منتجاته.
          </div>
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFilterType("")}
              className={`badge border ${
                !filterType
                  ? "border-gold bg-gold text-white"
                  : "border-navy-950/15 bg-white text-navy-700"
              }`}
            >
              الكل
            </button>
            {musarTypes.map((t) => (
              <span
                key={t.name}
                className={`inline-flex items-center gap-1 rounded-full border pr-2 ${
                  filterType === t.name
                    ? "border-gold bg-gold text-white"
                    : "border-navy-950/15 bg-white text-navy-700"
                }`}
              >
                <button
                  onClick={() => setFilterType(t.name)}
                  className="py-1 pr-2.5 text-xs font-medium"
                >
                  {t.name}
                  <span className="opacity-70">
                    {" "}
                    · {formatPrice(t.price)} <RiyalIcon />
                  </span>
                </button>
                <button
                  onClick={() => startEditType(t)}
                  disabled={typeBusy}
                  className="grid h-5 w-5 place-items-center rounded-full text-navy-500 hover:bg-black/10"
                  title="تعديل النوع والسعر"
                >
                  <EditIcon className="h-3 w-3" />
                </button>
                <button
                  onClick={() => deleteMusarType(t.name)}
                  disabled={typeBusy}
                  className="grid h-5 w-5 place-items-center rounded-full text-red-600 hover:bg-red-500/10"
                  title="حذف النوع"
                >
                  <TrashIcon className="h-3 w-3" />
                </button>
              </span>
            ))}
          </div>

          {/* محرّر تعديل نوع */}
          {editingType && (
            <div className="mb-3 rounded-lg border border-gold/40 bg-white p-3">
              <div className="mb-2 text-xs font-semibold text-navy-700">
                تعديل النوع: {editingType.originalName}
              </div>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <input
                  value={editingType.name}
                  onChange={(e) =>
                    setEditingType({ ...editingType, name: e.target.value })
                  }
                  placeholder="اسم النوع"
                  className="input !py-2 text-sm"
                />
                <input
                  type="number"
                  value={editingType.price}
                  onChange={(e) =>
                    setEditingType({ ...editingType, price: e.target.value })
                  }
                  placeholder={`السعر (${CURRENCY})`}
                  className="input !py-2 text-sm"
                />
                <input
                  type="number"
                  value={editingType.oldPrice}
                  onChange={(e) =>
                    setEditingType({ ...editingType, oldPrice: e.target.value })
                  }
                  placeholder="السعر قبل الخصم (اختياري)"
                  className="input !py-2 text-sm"
                />
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  type="button"
                  onClick={saveEditType}
                  disabled={typeBusy}
                  className="btn-gold !py-2 text-sm"
                >
                  حفظ
                </button>
                <button
                  type="button"
                  onClick={() => setEditingType(null)}
                  className="btn-outline !py-2 text-sm"
                >
                  إلغاء
                </button>
              </div>
              <p className="mt-2 text-[11px] text-navy-400">
                تغيير السعر يُطبّق على جميع منتجات هذا النوع.
              </p>
            </div>
          )}

          {/* إضافة نوع جديد بسعر */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_auto_auto_auto]">
            <input
              value={newTypeName}
              onChange={(e) => setNewTypeName(e.target.value)}
              placeholder="اسم نوع جديد (مثل: نص ترمة نقشة كبيرة)"
              className="input !py-2 text-sm"
            />
            <input
              type="number"
              value={newTypePrice}
              onChange={(e) => setNewTypePrice(e.target.value)}
              placeholder={`السعر (${CURRENCY})`}
              className="input !py-2 w-full text-sm sm:w-28"
            />
            <input
              type="number"
              value={newTypeOldPrice}
              onChange={(e) => setNewTypeOldPrice(e.target.value)}
              placeholder="قبل الخصم"
              className="input !py-2 w-full text-sm sm:w-28"
            />
            <button
              type="button"
              onClick={addMusarType}
              disabled={typeBusy || !newTypeName.trim() || !newTypePrice}
              className="btn-gold !py-2 whitespace-nowrap text-sm"
            >
              <PlusIcon className="h-4 w-4" /> إضافة نوع
            </button>
          </div>

          {filterType && (
            <button
              type="button"
              onClick={openAdd}
              className="btn-dark mt-3 w-full !py-2.5 text-sm"
            >
              <PlusIcon className="h-4 w-4" /> إضافة منتج تحت «{filterType}»
            </button>
          )}
        </div>
      )}

      {/* مقاسات الكمة — تظهر عند اختيار قسم الكمة */}
      {isKumaFilter && (
        <div className="mb-4 rounded-xl border border-gold/30 bg-gold/5 p-3">
          <div className="mb-2 text-xs font-semibold text-navy-700">
            المقاسات — اختر مقاسًا لعرض/إضافة كمم ذلك المقاس
          </div>
          <div className="flex flex-wrap gap-2">
            {KUMA_SIZES.map((s) => (
              <button
                key={s}
                onClick={() => setFilterSize(s)}
                className={`badge border ${
                  filterSize === s
                    ? "border-gold bg-gold text-white"
                    : "border-navy-950/15 bg-white text-navy-700"
                }`}
              >
                {s}
              </button>
            ))}
          </div>

          {filterSize && (
            <button
              type="button"
              onClick={openAdd}
              className="btn-dark mt-3 w-full !py-2.5 text-sm"
            >
              <PlusIcon className="h-4 w-4" /> إضافة كمة بمقاس «{filterSize}»
            </button>
          )}
        </div>
      )}

      {/* الأقسام العادية (الساعات، العصي، إلخ): زر إضافة فوري عند اختيار القسم */}
      {filterCat && !isMusarFilter && !isKumaFilter && (
        <button
          type="button"
          onClick={openAdd}
          className="btn-dark mb-4 w-full !py-2.5 text-sm"
        >
          <PlusIcon className="h-4 w-4" /> إضافة منتج جديد في «
          {filterCatObj?.name}»
        </button>
      )}

      {/* البحث: للمصار/الكمة يظهر بعد اختيار النوع/المقاس فقط */}
      {(!isMusarFilter || !!filterType) && (!isKumaFilter || !!filterSize) && (
        <div className="relative mb-4">
          <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
          <input
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder={
              isMusarFilter && filterType
                ? `بحث داخل «${filterType}» بالاسم/الرقم...`
                : isKumaFilter && filterSize
                ? `بحث داخل مقاس «${filterSize}»...`
                : "بحث عن منتج بالاسم/الرقم لتعديله أو حذفه..."
            }
            className="input pr-9"
          />
          {searchText && (
            <button
              type="button"
              onClick={() => setSearchText("")}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-xs text-navy-400 hover:text-navy-700"
            >
              مسح
            </button>
          )}
        </div>
      )}

      {isMusarFilter && !filterType ? (
        <div className="card mb-4 p-6 text-center text-sm text-navy-500">
          اختر نوع المصار أعلاه لعرض منتجاته والبحث فيها.
        </div>
      ) : isKumaFilter && !filterSize ? (
        <div className="card mb-4 p-6 text-center text-sm text-navy-500">
          اختر المقاس أعلاه لعرض كممه والبحث فيها.
        </div>
      ) : loading ? (
        <div className="card p-10 text-center text-navy-400">جارٍ التحميل...</div>
      ) : visible.length === 0 ? (
        <div className="card p-10 text-center text-navy-400">لا توجد منتجات</div>
      ) : (
        <div className="card divide-y divide-white/5 overflow-hidden">
          {visible.map((p) => (
            <div key={p.id} className="flex items-center gap-3 p-3">
              <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl bg-navy-50">
                {p.images[0] && (
                  <Image src={p.images[0]} alt={p.name} fill sizes="64px" className="object-cover" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h3 className="truncate font-semibold text-navy-950">{p.name}</h3>
                  {p.featured && (
                    <span className="badge bg-gold/15 text-gold-dark text-[10px]">مميز</span>
                  )}
                  {p.inStock === false && (
                    <span className="badge bg-red-500/15 text-red-600 text-[10px]">
                      نفذت
                    </span>
                  )}
                </div>
                <div className="text-xs text-navy-400">
                  {catMap.get(p.categoryId) || "-"}
                  {p.size && (
                    <span className="mr-2 text-gold-dark">• {p.size}</span>
                  )}
                  {p.musarType && (
                    <span className="mr-2 text-gold-dark">• {p.musarType}</span>
                  )}
                </div>
              </div>
              <div className="text-left">
                <div className="font-bold text-gold-dark">
                  {formatPrice(p.price)} <RiyalIcon />
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={() => openEdit(p)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-navy-950/15 text-navy-700 hover:border-gold/40 hover:text-gold-dark"
                >
                  <EditIcon className="h-4 w-4" />
                </button>
                <button
                  onClick={() => remove(p)}
                  className="grid h-9 w-9 place-items-center rounded-lg border border-red-400/40 text-red-600 hover:bg-red-500/10"
                >
                  <TrashIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "تعديل المنتج" : "إضافة منتج"}
      >
        <form onSubmit={save} className="space-y-4">
          <div>
            <label className="label">اسم المنتج *</label>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">القسم *</label>
              <select
                value={form.categoryId}
                onChange={(e) => onCategoryChange(e.target.value)}
                className="input"
                required
              >
                <option value="">اختر القسم</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            {isMusarForm ? (
              <div>
                <label className="label">السعر (من النوع)</label>
                <div className="input flex items-center justify-between bg-navy-50/60 text-navy-700">
                  <span className="font-bold text-gold-dark">
                    {selectedMusarType ? (
                      <>
                        {formatPrice(selectedMusarType.price)} <RiyalIcon />
                      </>
                    ) : (
                      "—"
                    )}
                  </span>
                  {selectedMusarType?.oldPrice ? (
                    <span className="text-xs text-navy-400 line-through">
                      {formatPrice(selectedMusarType.oldPrice)} <RiyalIcon />
                    </span>
                  ) : null}
                </div>
              </div>
            ) : (
              <div>
                <label className="label">
                  {isCanesForm
                    ? `السعر بدون بوكس * (${CURRENCY})`
                    : `السعر * (${CURRENCY})`}
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="input"
                  required
                />
              </div>
            )}
          </div>
          {isMusarForm && (
            <p className="-mt-2 text-xs text-navy-400">
              السعر والتخفيض يُداران من «أنواع المصار» أعلى الصفحة، ويُطبّقان على
              كل منتجات النوع.
            </p>
          )}

          {isCanesForm && (
            <div>
              <label className="label">السعر مع البوكس ({CURRENCY}) (اختياري)</label>
              <input
                type="number"
                step="0.01"
                value={form.boxPrice}
                onChange={(e) => setForm({ ...form, boxPrice: e.target.value })}
                className="input"
                placeholder="مثال: 20"
              />
              <p className="mt-1 text-xs text-navy-400">
                إذا تركته فارغًا فلن يظهر خيار البوكس لهذه العصا.
              </p>
            </div>
          )}

          {!isMusarForm && (
            <div>
              <label className="label">السعر قبل الخصم (للتخفيض، اختياري)</label>
              <input
                type="number"
                step="0.01"
                value={form.oldPrice}
                onChange={(e) => setForm({ ...form, oldPrice: e.target.value })}
                className="input"
                placeholder="يظهر مشطوبًا بجانب السعر"
              />
            </div>
          )}

          <div>
            <label className="label">وصف مختصر</label>
            <input
              value={form.shortDescription}
              onChange={(e) =>
                setForm({ ...form, shortDescription: e.target.value })
              }
              className="input"
            />
          </div>

          <div>
            <label className="label">الوصف التفصيلي</label>
            <textarea
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="input resize-none"
              rows={3}
            />
          </div>

          {!isMusarForm && (
            <div>
              <label className="label">صور المنتج</label>
              <ImageUploader
                value={form.images}
                onChange={(images) => setForm({ ...form, images })}
              />
            </div>
          )}

          {isKumaForm ? (
            <div>
              <label className="label">المقاس *</label>
              <select
                value={form.size}
                onChange={(e) => setForm({ ...form, size: e.target.value })}
                className="input"
                required
              >
                {KUMA_SIZES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-xs text-navy-400">
                كل كمّة تُضاف بمقاس واحد وسعر واحد. لإضافة مقاس آخر, أضف منتجًا
                جديدًا.
              </p>
            </div>
          ) : isMusarForm ? (
            <div className="space-y-4">
              <div>
                <label className="label">نوع المصار *</label>
                <select
                  value={
                    form.musarType && musarTypeOptions.includes(form.musarType)
                      ? form.musarType
                      : "__new__"
                  }
                  onChange={(e) => {
                    const v = e.target.value;
                    setForm({ ...form, musarType: v === "__new__" ? "" : v });
                  }}
                  className="input"
                >
                  {musarTypeOptions.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                  <option value="__new__">+ نوع جديد...</option>
                </select>
                {(!form.musarType ||
                  !musarTypeOptions.includes(form.musarType)) && (
                  <input
                    value={form.musarType}
                    onChange={(e) =>
                      setForm({ ...form, musarType: e.target.value })
                    }
                    className="input mt-2"
                    placeholder="اكتب اسم النوع الجديد (مثل: نص ترمة نقشة كبيرة)"
                    autoFocus
                  />
                )}
                <p className="mt-1 text-xs text-navy-400">
                  اختر نوعًا من القائمة أو «+ نوع جديد» لإضافة نوع. يظهر النوع
                  كفلتر في صفحة المصار.
                </p>
              </div>
              <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="label !mb-0">
                  الأشكال / الألوان (نفس السعر)
                </label>
                <button
                  type="button"
                  onClick={addVariant}
                  className="text-xs font-semibold text-gold-dark hover:underline"
                >
                  + إضافة شكل
                </button>
              </div>
              <div className="space-y-3">
                {form.variants.map((v, i) => (
                  <div
                    key={i}
                    className="rounded-xl border border-navy-950/10 p-3"
                  >
                    <div className="mb-2 flex items-center gap-2">
                      <input
                        value={v.label}
                        onChange={(e) =>
                          updateVariant(i, { label: e.target.value })
                        }
                        placeholder="اسم الشكل / اللون (اختياري — مثال: أحمر)"
                        className="input !py-2 flex-1 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() => removeVariant(i)}
                        className="grid h-9 w-10 place-items-center rounded-lg border border-red-400/40 text-red-600"
                      >
                        <TrashIcon className="h-4 w-4" />
                      </button>
                    </div>
                    <ImageUploader
                      value={v.image ? [v.image] : []}
                      onChange={(imgs) =>
                        updateVariant(i, { image: imgs[imgs.length - 1] || "" })
                      }
                      multiple={false}
                    />
                  </div>
                ))}
                {form.variants.length === 0 && (
                  <p className="text-xs text-navy-400">
                    أضف أشكال/ألوان هذا النوع من المصار، وكلها بنفس السعر أعلاه.
                  </p>
                )}
              </div>
              </div>
            </div>
          ) : (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label className="label !mb-0">الخيارات (اللون، الحجم...)</label>
                <button
                  type="button"
                  onClick={addOption}
                  className="text-xs font-semibold text-gold-dark hover:underline"
                >
                  + إضافة خيار
                </button>
              </div>
              <div className="space-y-2">
                {form.options.map((o, i) => (
                  <div key={i} className="flex gap-2">
                    <input
                      value={o.name}
                      onChange={(e) => updateOption(i, { name: e.target.value })}
                      placeholder="اسم الخيار"
                      className="input !py-2 w-1/3 text-sm"
                    />
                    <input
                      value={o.values}
                      onChange={(e) =>
                        updateOption(i, { values: e.target.value })
                      }
                      placeholder="القيم مفصولة بفاصلة"
                      className="input !py-2 flex-1 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removeOption(i)}
                      className="grid w-10 place-items-center rounded-lg border border-red-400/40 text-red-600"
                    >
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* محتويات البوكس (قسم البوسكات) */}
          {isBoskatForm && (
            <div className="space-y-4 rounded-xl border border-blue-600/30 bg-blue-600/5 p-3">
              <div className="text-sm font-bold text-navy-800">محتويات البوكس</div>

              {/* نوع المحتوى */}
              <div>
                <label className="label">نوع المحتوى</label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      {
                        v: "fixed",
                        t: "محتوى ثابت",
                        d: "محتويات يحددها المدير تظهر للعميل كما هي",
                      },
                      {
                        v: "choice",
                        t: "السماح للعميل بالاختيار",
                        d: "يختار العميل قطعة واحدة من كل قسم مُضاف",
                      },
                    ] as { v: BoxContentType; t: string; d: string }[]
                  ).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => setForm({ ...form, boxContentType: o.v })}
                      className={`rounded-xl border p-2.5 text-right text-sm transition ${
                        form.boxContentType === o.v
                          ? "border-blue-600 bg-blue-600/10"
                          : "border-navy-950/15 bg-white hover:border-blue-500"
                      }`}
                    >
                      <div className="font-bold text-navy-800">{o.t}</div>
                      <div className="text-[11px] text-navy-500">{o.d}</div>
                    </button>
                  ))}
                </div>
                {form.boxContentType === "choice" && (
                  <p className="mt-1 text-xs text-navy-400">
                    سيختار العميل قطعة واحدة من كل قسم تضيفه أدناه.
                  </p>
                )}
              </div>

              {/* طريقة السعر */}
              <div>
                <label className="label">طريقة حساب السعر</label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      {
                        v: "fixed",
                        t: "سعر ثابت للبوكس",
                        d: `السعر المُدخل أعلاه (${CURRENCY})`,
                      },
                      {
                        v: "sum",
                        t: "حساب من المنتجات",
                        d: "مجموع أسعار محتويات البوكس",
                      },
                    ] as { v: BoxPriceType; t: string; d: string }[]
                  ).map((o) => (
                    <button
                      key={o.v}
                      type="button"
                      onClick={() => setForm({ ...form, boxPriceType: o.v })}
                      className={`rounded-xl border p-2.5 text-right text-sm transition ${
                        form.boxPriceType === o.v
                          ? "border-blue-600 bg-blue-600/10"
                          : "border-navy-950/15 bg-white hover:border-blue-500"
                      }`}
                    >
                      <div className="font-bold text-navy-800">{o.t}</div>
                      <div className="text-[11px] text-navy-500">{o.d}</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* العناصر المختارة */}
              <div>
                <div className="mb-2 flex items-center justify-between">
                  <label className="label !mb-0">
                    المنتجات داخل البوكس ({form.boxItems.length})
                  </label>
                  {form.boxItems.length > 0 && (
                    <button
                      type="button"
                      onClick={clearBoxItems}
                      className="text-xs font-semibold text-red-600 hover:underline"
                    >
                      مسح الكل
                    </button>
                  )}
                </div>
                {form.boxItems.length === 0 ? (
                  <p className="text-xs text-navy-400">
                    لم تُضف أي منتج بعد. استخدم الإضافة السريعة أو البحث بالأسفل.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {form.boxItems.map((b) => {
                      const p = boxItemProducts.get(b.productId);
                      return (
                        <div
                          key={b.productId}
                          className="flex items-center gap-2 rounded-lg border border-navy-950/10 bg-white p-2"
                        >
                          <span className="relative h-10 w-10 flex-shrink-0 overflow-hidden rounded-md bg-navy-50">
                            {p?.images?.[0] && (
                              <Image
                                src={p.images[0]}
                                alt={p?.name || ""}
                                fill
                                sizes="40px"
                                className="object-cover"
                              />
                            )}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-sm text-navy-800">
                            {p?.name || "—"}
                            <span className="mr-1 text-[11px] text-navy-400">
                              {catMap.get(p?.categoryId || "") || ""}
                            </span>
                          </span>
                          <div className="inline-flex items-center rounded-lg border border-navy-950/15">
                            <button
                              type="button"
                              onClick={() => updateBoxQty(b.productId, -1)}
                              className="grid h-7 w-7 place-items-center text-navy-700"
                            >
                              <MinusIcon className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-7 text-center text-sm font-bold">
                              {b.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateBoxQty(b.productId, 1)}
                              className="grid h-7 w-7 place-items-center text-navy-700"
                            >
                              <PlusIcon className="h-3.5 w-3.5" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeBoxItem(b.productId)}
                            className="grid h-7 w-8 place-items-center rounded-lg border border-red-400/40 text-red-600"
                          >
                            <TrashIcon className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* الإضافة السريعة حسب القسم */}
              <div>
                <label className="label">إضافة سريعة (كل منتجات قسم)</label>
                <div className="flex flex-wrap gap-2">
                  {quickAddCategories.map((c) => {
                    const cnt = products.filter(
                      (p) => p.categoryId === c.id && p.id !== editing?.id
                    ).length;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => addCategoryToBox(c.id)}
                        disabled={cnt === 0}
                        className="badge border border-blue-600/30 bg-white text-navy-700 hover:border-blue-500 disabled:opacity-40"
                      >
                        + كل {c.name} ({cnt})
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* بحث وإضافة فردية */}
              <div>
                <label className="label">إضافة منتج محدد</label>
                <div className="relative mb-2">
                  <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                  <input
                    value={boxSearch}
                    onChange={(e) => setBoxSearch(e.target.value)}
                    placeholder="ابحث بالاسم..."
                    className="input pr-9 !py-2 text-sm"
                  />
                </div>
                <div className="max-h-52 space-y-1 overflow-y-auto rounded-lg border border-navy-950/10 p-1">
                  {boxCandidateProducts.slice(0, 40).map((p) => {
                    const added = form.boxItems.some(
                      (b) => b.productId === p.id
                    );
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => addBoxItem(p.id)}
                        disabled={added}
                        className={`flex w-full items-center gap-2 rounded-md p-1.5 text-right text-sm ${
                          added ? "opacity-40" : "hover:bg-blue-600/5"
                        }`}
                      >
                        <span className="relative h-8 w-8 flex-shrink-0 overflow-hidden rounded bg-navy-50">
                          {p.images?.[0] && (
                            <Image
                              src={p.images[0]}
                              alt={p.name}
                              fill
                              sizes="32px"
                              className="object-cover"
                            />
                          )}
                        </span>
                        <span className="min-w-0 flex-1 truncate text-navy-800">
                          {p.name}
                        </span>
                        <span className="text-[11px] text-navy-400">
                          {catMap.get(p.categoryId) || ""}
                        </span>
                        {added ? (
                          <CheckIcon className="h-4 w-4 text-blue-600" />
                        ) : (
                          <PlusIcon className="h-4 w-4 text-navy-500" />
                        )}
                      </button>
                    );
                  })}
                  {boxCandidateProducts.length === 0 && (
                    <p className="p-2 text-center text-xs text-navy-400">
                      لا توجد منتجات مطابقة
                    </p>
                  )}
                </div>
              </div>

              {/* خيارات بسعر إضافي (مثل نوع المصار) */}
              <div className="rounded-xl border border-blue-600/20 bg-blue-600/5 p-3">
                <div className="mb-1 flex items-center justify-between">
                  <label className="label !mb-0">
                    نوع المصار داخل البوكس (اختياري)
                  </label>
                  <button
                    type="button"
                    onClick={addBoxOption}
                    className="text-xs font-bold text-blue-700 hover:underline"
                  >
                    + إضافة مجموعة خيارات
                  </button>
                </div>
                <p className="mb-3 text-[11px] leading-5 text-navy-500">
                  اختر أنواع المصار من القائمة (من قسم «أنواع المصار»). النوع
                  الأساسي المشمول اجعل مبلغه <b>0</b> (مثال: نص ترمة = 0). للأنواع
                  الأخرى ضع مبلغًا موجبًا للزيادة (سوبر ترمة = 10) أو سالبًا للخصم
                  (‑5). يختار العميل نوعًا واحدًا ويتغيّر سعر البوكس تلقائيًا.
                </p>

                {form.boxOptions.length === 0 ? (
                  <p className="text-xs text-navy-400">
                    لا توجد خيارات إضافية. البوكس يُباع بسعره الأساسي فقط.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {form.boxOptions.map((opt, oi) => (
                      <div
                        key={oi}
                        className="rounded-lg border border-navy-950/10 bg-white p-2.5"
                      >
                        <div className="mb-2 flex items-center gap-2">
                          <input
                            value={opt.name}
                            onChange={(e) =>
                              updateBoxOptionName(oi, e.target.value)
                            }
                            placeholder="اسم المجموعة (مثال: نوع المصار)"
                            className="input !py-2 flex-1 text-sm"
                          />
                          <button
                            type="button"
                            onClick={() => removeBoxOption(oi)}
                            className="grid h-8 w-8 flex-shrink-0 place-items-center rounded-lg border border-red-200 text-red-600"
                          >
                            <TrashIcon className="h-4 w-4" />
                          </button>
                        </div>
                        <div className="space-y-2">
                          {opt.choices.map((ch, ci) => (
                            <div key={ci} className="flex items-center gap-2">
                              <select
                                value={ch.label}
                                onChange={(e) =>
                                  updateBoxOptionChoice(oi, ci, {
                                    label: e.target.value,
                                  })
                                }
                                className="input !py-1.5 flex-1 text-sm"
                              >
                                <option value="">اختر نوع المصار…</option>
                                {musarTypes.map((t) => (
                                  <option key={t.name} value={t.name}>
                                    {t.name} ({formatPrice(t.price)} {CURRENCY})
                                  </option>
                                ))}
                                {ch.label &&
                                  !musarTypes.some(
                                    (t) => t.name === ch.label
                                  ) && (
                                    <option value={ch.label}>
                                      {ch.label}
                                    </option>
                                  )}
                              </select>
                              <div className="relative w-28 flex-shrink-0">
                                <input
                                  value={ch.price}
                                  onChange={(e) => {
                                    let v = e.target.value.replace(
                                      /[^\d.-]/g,
                                      ""
                                    );
                                    v =
                                      (v.startsWith("-") ? "-" : "") +
                                      v.replace(/-/g, "");
                                    updateBoxOptionChoice(oi, ci, { price: v });
                                  }}
                                  inputMode="text"
                                  placeholder="0"
                                  title="0 = مشمول، رقم موجب = زيادة، رقم سالب = خصم"
                                  className="input !py-1.5 pl-10 text-sm"
                                />
                                <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] text-navy-400">
                                  {CURRENCY}
                                </span>
                              </div>
                              <button
                                type="button"
                                onClick={() => removeBoxOptionChoice(oi, ci)}
                                className="grid h-7 w-7 flex-shrink-0 place-items-center rounded-md text-navy-400 hover:text-red-600"
                              >
                                <MinusIcon className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          ))}
                          <button
                            type="button"
                            onClick={() => addBoxOptionChoice(oi)}
                            className="text-xs font-semibold text-blue-700 hover:underline"
                          >
                            + إضافة خيار
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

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
              توصيل مجاني إلى المكتب لهذا المنتج 🎉
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-blue-600/30 bg-blue-600/5 p-3 text-sm font-medium text-navy-800">
              <input
                type="checkbox"
                checked={form.freeDeliveryHome}
                onChange={(e) =>
                  setForm({ ...form, freeDeliveryHome: e.target.checked })
                }
                className="h-4 w-4 accent-blue-600"
              />
              توصيل مجاني إلى المنزل لهذا المنتج 🎉
            </label>
          </div>

          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm text-navy-700">
              <input
                type="checkbox"
                checked={form.featured}
                onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                className="h-4 w-4 accent-gold"
              />
              منتج مميز
            </label>
            <label className="flex items-center gap-2 text-sm text-navy-700">
              <input
                type="checkbox"
                checked={form.inStock}
                onChange={(e) => setForm({ ...form, inStock: e.target.checked })}
                className="h-4 w-4 accent-gold"
              />
              متوفر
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
