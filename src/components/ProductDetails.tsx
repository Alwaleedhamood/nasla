"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { BoxLineItem, Product } from "@/lib/types";
import { computeBoxOptionsSurcharge } from "@/lib/box";
import { useCart } from "@/context/CartContext";
import {
  BOX_OPTION_NAME,
  BOX_WITH,
  BOX_WITHOUT,
  VARIANT_OPTION_NAME,
} from "@/lib/constants";
import { formatPrice } from "@/lib/format";
import FavoriteButton from "./FavoriteButton";
import { BagIcon, CheckIcon, MinusIcon, PlusIcon, RiyalIcon } from "./icons";

function discountPct(price: number, oldPrice?: number) {
  if (!oldPrice || oldPrice <= price) return 0;
  return Math.round(((oldPrice - price) / oldPrice) * 100);
}

function PriceTag({
  value,
  oldValue,
  size = "md",
}: {
  value: number;
  oldValue?: number;
  size?: "md" | "lg";
}) {
  const hasOld = oldValue && oldValue > value;
  return (
    <span className="flex items-baseline gap-2">
      <span
        className={`font-extrabold ${hasOld ? "text-blue-600" : "text-navy-950"} ${
          size === "lg" ? "text-2xl" : "text-base"
        }`}
      >
        {formatPrice(value)} <RiyalIcon className="opacity-80" />
      </span>
      {hasOld ? (
        <span className="text-sm text-navy-400 line-through">
          {formatPrice(oldValue!)}
        </span>
      ) : null}
    </span>
  );
}

export default function ProductDetails({
  product,
  categoryName,
  related = [],
  boxContents = [],
}: {
  product: Product;
  categoryName?: string;
  related?: Product[];
  boxContents?: BoxLineItem[];
}) {
  const { addItem, items } = useCart();
  const inCart = items.some((i) => i.productId === product.id);
  const router = useRouter();
  const [activeImg, setActiveImg] = useState(0);
  const [qty, setQty] = useState(1);
  const [lightbox, setLightbox] = useState(false);
  const [descOpen, setDescOpen] = useState(false);
  const isUnique = !!product.size || !!product.musarType;
  const hasBox = !!product.boxPrice;
  const variants = product.variants || [];
  const hasVariants = variants.length > 0;
  const galleryImages = hasVariants
    ? variants.map((v) => v.image)
    : product.images;
  const [selected, setSelected] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    product.options?.forEach((o) => {
      if (o.values[0]) init[o.name] = o.values[0];
    });
    if (product.boxPrice) init[BOX_OPTION_NAME] = BOX_WITHOUT;
    return init;
  });

  const withBox = hasBox && selected[BOX_OPTION_NAME] === BOX_WITH;
  const effectivePrice = withBox ? product.boxPrice! : product.price;
  const effectiveOldPrice = withBox ? undefined : product.oldPrice;

  // ——— البوكس (قسم البوسكات) ———
  const isBox =
    boxContents.length > 0 ||
    product.boxContentType === "fixed" ||
    product.boxContentType === "choice";
  const isChoiceBox = isBox && product.boxContentType === "choice";

  // تجميع محتويات البوكس القابل للاختيار حسب القسم (يختار العميل قطعة من كل قسم)
  const boxGroups = useMemo(() => {
    if (!isChoiceBox) {
      return [] as {
        categoryId: string;
        categoryName: string;
        items: BoxLineItem[];
      }[];
    }
    const map = new Map<
      string,
      { categoryId: string; categoryName: string; items: BoxLineItem[] }
    >();
    for (const it of boxContents) {
      const cid = it.categoryId || "_";
      if (!map.has(cid)) {
        map.set(cid, {
          categoryId: cid,
          categoryName: it.categoryName || "منتجات",
          items: [],
        });
      }
      map.get(cid)!.items.push(it);
    }
    return Array.from(map.values());
  }, [isChoiceBox, boxContents]);

  const [selectedByCat, setSelectedByCat] = useState<Record<string, string>>(
    () => {
      // اختيار افتراضي جاهز: أول منتج من كل قسم — يستطيع العميل تغييره أو تركه كما هو
      const init: Record<string, string> = {};
      if (product.boxContentType === "choice") {
        for (const it of boxContents) {
          const cid = it.categoryId || "_";
          if (!(cid in init)) init[cid] = it.productId;
        }
      }
      return init;
    }
  );
  const selectOne = (categoryId: string, productId: string) =>
    setSelectedByCat((s) => ({
      ...s,
      [categoryId]: s[categoryId] === productId ? "" : productId,
    }));

  // خيارات البوكس بسعر إضافي (مثل نوع المصار): اختيار افتراضي = أول خيار من كل مجموعة
  const boxOptions = useMemo(
    () => (isBox ? product.boxOptions || [] : []),
    [isBox, product.boxOptions]
  );
  const [selectedBoxOptions, setSelectedBoxOptions] = useState<
    Record<string, string>
  >(() => {
    const init: Record<string, string> = {};
    (product.boxOptions || []).forEach((o) => {
      if (o.choices[0]) init[o.name] = o.choices[0].label;
    });
    return init;
  });
  const boxOptionsSurcharge = useMemo(
    () => computeBoxOptionsSurcharge(boxOptions, selectedBoxOptions),
    [boxOptions, selectedBoxOptions]
  );

  const chosenBoxItems = useMemo(
    () =>
      boxContents.filter(
        (it) => selectedByCat[it.categoryId || "_"] === it.productId
      ),
    [boxContents, selectedByCat]
  );
  const selectedGroupCount = boxGroups.filter(
    (g) => selectedByCat[g.categoryId]
  ).length;
  const boxComplete =
    !isChoiceBox || (boxGroups.length > 0 && selectedGroupCount === boxGroups.length);

  // سعر البوكس القابل للاختيار المحسوب من المنتجات المختارة
  const boxEffectivePrice = useMemo(() => {
    if (isChoiceBox && product.boxPriceType === "sum") {
      return chosenBoxItems.reduce(
        (sum, it) => sum + (it.price || 0) * it.quantity,
        0
      );
    }
    return undefined;
  }, [isChoiceBox, product.boxPriceType, chosenBoxItems]);

  const boxBasePrice =
    boxEffectivePrice !== undefined && boxEffectivePrice > 0
      ? boxEffectivePrice
      : effectivePrice;
  const displayPrice = isBox
    ? Math.max(0, boxBasePrice + boxOptionsSurcharge)
    : effectivePrice;
  const pct = discountPct(displayPrice, effectiveOldPrice);

  const add = () => {
    const chosen = isChoiceBox ? chosenBoxItems : boxContents;
    addItem(
      {
        productId: product.id,
        name: product.name,
        price: isBox ? displayPrice : effectivePrice,
        image: hasVariants ? variants[activeImg]?.image : product.images[0],
        selectedOptions: {
          ...selected,
          ...(product.size ? { المقاس: product.size } : {}),
          ...(hasVariants
            ? { [VARIANT_OPTION_NAME]: variants[activeImg]?.label }
            : {}),
          ...(isBox ? selectedBoxOptions : {}),
        },
        unique: isUnique,
        musar: !!product.musarType,
        freeDelivery: !!product.freeDelivery,
        freeDeliveryHome: !!product.freeDeliveryHome,
        ...(isBox && chosen.length
          ? {
              boxItems: chosen.map((b) => ({
                productId: b.productId,
                name: b.name,
                quantity: b.quantity,
                image: b.image,
                price: b.price,
              })),
            }
          : {}),
      },
      isUnique ? 1 : qty
    );
  };

  const buyNow = () => {
    add();
    router.push("/cart");
  };

  const outOfStock = product.inStock === false;
  const canAdd = !outOfStock && boxComplete;

  return (
    <div className="pb-24 sm:pb-6 lg:pb-0">
      <div className="grid gap-8 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <button
            type="button"
            onClick={() => galleryImages[activeImg] && setLightbox(true)}
            className="group relative block aspect-square w-full cursor-zoom-in overflow-hidden rounded-3xl border border-navy-950/10 bg-navy-50"
          >
            {galleryImages[activeImg] ? (
              <Image
                src={galleryImages[activeImg]}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            ) : (
              <div className="grid h-full place-items-center text-navy-300">
                لا توجد صورة
              </div>
            )}
            {pct > 0 && (
              <span className="absolute right-3 top-3 rounded-lg bg-blue-500 px-2.5 py-1 text-sm font-extrabold text-white shadow">
                وفّر {pct}%
              </span>
            )}
            <FavoriteButton
              product={product}
              inactiveClassName="text-white hover:text-red-500"
              className="absolute left-3 top-3 h-9 w-9 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
            />
          </button>

          {/* Dots */}
          {galleryImages.length > 1 && (
            <div className="mt-3 flex justify-center gap-1.5">
              {galleryImages.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  aria-label={`صورة ${i + 1}`}
                  className={`h-2 rounded-full transition-all ${
                    i === activeImg ? "w-5 bg-blue-600" : "w-2 bg-navy-950/20"
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div>
          {categoryName && (
            <Link
              href="/products"
              className="text-sm font-semibold text-gold-dark underline underline-offset-4"
            >
              {categoryName}
            </Link>
          )}
          <h1 className="mt-1 font-display text-2xl font-bold text-navy-950 sm:text-3xl">
            {product.name}
          </h1>

          {/* Subtitle: size / type */}
          {(product.size || product.musarType) && (
            <p className="mt-1 text-sm text-navy-500">
              {product.size || product.musarType}
            </p>
          )}

          <div className="mt-4">
            <PriceTag
              value={displayPrice}
              oldValue={effectiveOldPrice}
              size="lg"
            />
          </div>

          {outOfStock && (
            <span className="badge mt-3 inline-block bg-red-500/15 text-red-600">
              نفذت الكمية حاليًا
            </span>
          )}

          {/* Description with "More" */}
          {product.description && (
            <div className="mt-5">
              <p
                className={`leading-relaxed text-navy-600 ${
                  descOpen ? "" : "line-clamp-3"
                }`}
              >
                {product.description}
              </p>
              {product.description.length > 100 && (
                <button
                  onClick={() => setDescOpen((v) => !v)}
                  className="mt-1 text-sm font-bold text-navy-900 underline underline-offset-4"
                >
                  {descOpen ? "أقل" : "المزيد"}
                </button>
              )}
            </div>
          )}

          {/* محتويات البوكس (قسم البوسكات) */}
          {isBox && boxContents.length > 0 && (
            <div className="mt-6 rounded-2xl border border-blue-600/20 bg-blue-50/40 p-4">
              {isChoiceBox ? (
                <>
                  <div className="mb-3 flex items-center justify-between">
                    <span className="label !mb-0">اختر محتويات البوكس</span>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${
                        boxComplete
                          ? "bg-blue-600 text-white"
                          : "border border-blue-600/30 bg-white text-blue-700"
                      }`}
                    >
                      اخترت {selectedGroupCount} من {boxGroups.length}
                    </span>
                  </div>
                  <div className="space-y-4">
                    {boxGroups.map((g) => (
                      <div key={g.categoryId}>
                        <div className="mb-2 flex items-center gap-2 text-sm font-bold text-navy-800">
                          <span>{g.categoryName}</span>
                          {selectedByCat[g.categoryId] ? (
                            <span className="flex items-center gap-1 text-blue-700">
                              <CheckIcon className="h-4 w-4" /> تم الاختيار
                            </span>
                          ) : (
                            <span className="font-normal text-navy-400">
                              اختر قطعة واحدة
                            </span>
                          )}
                        </div>
                        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                          {g.items.map((it) => {
                            const active =
                              selectedByCat[g.categoryId] === it.productId;
                            return (
                              <button
                                key={it.productId}
                                type="button"
                                onClick={() => selectOne(g.categoryId, it.productId)}
                                className={`relative overflow-hidden rounded-2xl border bg-white text-right transition ${
                                  active
                                    ? "border-blue-600 ring-2 ring-blue-600/40"
                                    : "border-navy-950/15 hover:border-blue-500"
                                }`}
                                title={it.name}
                              >
                                <span className="relative block aspect-square w-full overflow-hidden bg-navy-50">
                                  {it.image ? (
                                    <Image
                                      src={it.image}
                                      alt={it.name}
                                      fill
                                      sizes="(max-width: 640px) 45vw, 200px"
                                      className="object-cover"
                                    />
                                  ) : null}
                                  {active && (
                                    <span className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-blue-600 text-white shadow-md">
                                      <CheckIcon className="h-4 w-4" />
                                    </span>
                                  )}
                                </span>
                                <span className="block p-2">
                                  <span className="line-clamp-2 text-xs font-semibold text-navy-800">
                                    {it.name}
                                  </span>
                                  {product.boxPriceType === "sum" &&
                                    typeof it.price === "number" &&
                                    it.price > 0 && (
                                      <span className="mt-0.5 flex items-center gap-1 text-[11px] font-bold text-blue-700">
                                        {formatPrice(it.price)} <RiyalIcon />
                                      </span>
                                    )}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <>
                  <span className="label">محتويات البوكس</span>
                  <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                    {boxContents.map((it) => (
                      <div
                        key={it.productId}
                        className="relative overflow-hidden rounded-2xl border border-navy-950/10 bg-white text-right"
                      >
                        <span className="relative block aspect-square w-full overflow-hidden bg-navy-50">
                          {it.image ? (
                            <Image
                              src={it.image}
                              alt={it.name}
                              fill
                              sizes="(max-width: 640px) 45vw, 200px"
                              className="object-cover"
                            />
                          ) : null}
                          {it.quantity > 1 && (
                            <span className="absolute right-2 top-2 rounded-full bg-blue-600 px-2 py-0.5 text-[11px] font-bold text-white shadow-md">
                              ×{it.quantity}
                            </span>
                          )}
                        </span>
                        <span className="block p-2">
                          <span className="line-clamp-2 text-xs font-semibold text-navy-800">
                            {it.name}
                          </span>
                        </span>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* خيارات إضافية للبوكس (مثل نوع المصار) */}
          {isBox && boxOptions.length > 0 && (
            <div className="mt-5 space-y-4">
              {boxOptions.map((opt) => (
                <div key={opt.name}>
                  <span className="label">{opt.name}</span>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {opt.choices.map((c) => {
                      const active = selectedBoxOptions[opt.name] === c.label;
                      return (
                        <button
                          key={c.label}
                          type="button"
                          onClick={() =>
                            setSelectedBoxOptions((s) => ({
                              ...s,
                              [opt.name]: c.label,
                            }))
                          }
                          className={`rounded-xl border p-2.5 text-right text-sm transition ${
                            active
                              ? "border-blue-600 bg-blue-600/10 ring-1 ring-blue-600/40"
                              : "border-navy-950/15 bg-white hover:border-blue-500"
                          }`}
                        >
                          <span className="flex items-center justify-between gap-1">
                            <span className="font-semibold text-navy-800">
                              {c.label}
                            </span>
                            {active && (
                              <CheckIcon className="h-4 w-4 flex-shrink-0 text-blue-600" />
                            )}
                          </span>
                          <span className="mt-0.5 block text-[11px]">
                            {c.price > 0 ? (
                              <span className="flex items-center gap-1 font-bold text-blue-700">
                                +{formatPrice(c.price)} <RiyalIcon />
                              </span>
                            ) : c.price < 0 ? (
                              <span className="flex items-center gap-1 font-bold text-green-700">
                                −{formatPrice(Math.abs(c.price))} <RiyalIcon />
                              </span>
                            ) : (
                              <span className="text-navy-400">مشمول بالسعر</span>
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* المصار: الشكل / اللون */}
          {hasVariants && (
            <div className="mt-5">
              <span className="label">
                الشكل / اللون
                <span className="mr-2 font-normal text-navy-400">
                  ({variants[activeImg]?.label})
                </span>
              </span>
              <div className="flex flex-wrap gap-2">
                {variants.map((v, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImg(i)}
                    className={`overflow-hidden rounded-xl border transition ${
                      i === activeImg
                        ? "border-blue-600 ring-2 ring-blue-600/30"
                        : "border-navy-950/15 hover:border-blue-500"
                    }`}
                    title={v.label}
                  >
                    <span className="relative block h-14 w-14">
                      <Image
                        src={v.image}
                        alt={v.label}
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* خيار التغليف (العصي) */}
          {hasBox && (
            <div className="mt-6">
              <span className="label">التغليف</span>
              <div className="flex flex-wrap gap-2">
                {[
                  { val: BOX_WITHOUT, price: product.price },
                  { val: BOX_WITH, price: product.boxPrice! },
                ].map(({ val, price }) => (
                  <button
                    key={val}
                    onClick={() =>
                      setSelected((s) => ({ ...s, [BOX_OPTION_NAME]: val }))
                    }
                    className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                      selected[BOX_OPTION_NAME] === val
                        ? "border-blue-600 bg-blue-600/10 text-blue-700"
                        : "border-navy-950/15 text-navy-700 hover:border-blue-500"
                    }`}
                  >
                    <span>{val}</span>
                    <span className="text-xs opacity-70">
                      {formatPrice(price)} <RiyalIcon />
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Options */}
          {product.options?.map((opt) => (
            <div key={opt.name} className="mt-6">
              <span className="label">{opt.name}</span>
              <div className="flex flex-wrap gap-2">
                {opt.values.map((v) => (
                  <button
                    key={v}
                    onClick={() =>
                      setSelected((s) => ({ ...s, [opt.name]: v }))
                    }
                    className={`rounded-xl border px-4 py-2 text-sm font-medium transition ${
                      selected[opt.name] === v
                        ? "border-blue-600 bg-blue-600/10 text-blue-700"
                        : "border-navy-950/15 text-navy-700 hover:border-blue-500"
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Quantity */}
          {isUnique ? (
            <p className="mt-6 text-sm text-navy-500">
              قطعة فريدة — متوفرة بقطعة واحدة فقط
            </p>
          ) : (
            <div className="mt-6">
              <span className="label">الكمية</span>
              <div className="inline-flex items-center rounded-xl border border-navy-950/15 bg-white">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="grid h-11 w-11 place-items-center text-navy-700 hover:text-blue-700"
                  aria-label="نقص"
                >
                  <MinusIcon className="h-4 w-4" />
                </button>
                <span className="w-12 text-center font-bold text-navy-950">
                  {qty}
                </span>
                <button
                  onClick={() => setQty((q) => q + 1)}
                  className="grid h-11 w-11 place-items-center text-navy-700 hover:text-blue-700"
                  aria-label="زيادة"
                >
                  <PlusIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* Actions (desktop / inline) */}
          <div className="mt-7 hidden flex-wrap gap-3 sm:flex">
            {inCart ? (
              <>
                <Link
                  href="/cart"
                  className="btn-gold px-6 !py-2.5 text-sm"
                >
                  <CheckIcon className="h-4 w-4" /> إتمام الطلب
                </Link>
                {!isUnique && (
                  <button
                    onClick={add}
                    disabled={!canAdd}
                    className="btn-outline px-6 !py-2.5 text-sm"
                  >
                    <PlusIcon className="h-4 w-4" /> إضافة أخرى
                  </button>
                )}
              </>
            ) : (
              <>
                <button
                  onClick={add}
                  disabled={!canAdd}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
                >
                  <BagIcon className="h-4 w-4" /> أضف للسلة
                </button>
                <button
                  onClick={buyNow}
                  disabled={!canAdd}
                  className="btn-outline px-6 !py-2.5 text-sm"
                >
                  اطلب الآن
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* يُشترى معه عادة */}
      {related.length > 0 && (
        <section className="mt-12">
          <h2 className="mb-4 text-lg font-bold text-navy-950">
            يُشترى معه عادة
          </h2>
          <div className="hide-scrollbar -mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
            {related.map((p) => (
              <RelatedItem key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* Sticky bottom bar (mobile) — شريط وسطي غير ممتد بعرض الصفحة */}
      <div className="fixed inset-x-0 bottom-4 z-40 px-4 sm:hidden">
        {inCart ? (
          <Link
            href="/cart"
            className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-full border border-gold/30 bg-white/95 px-3 py-2 shadow-luxe backdrop-blur"
          >
            <span className="flex items-center gap-2 pr-1 text-sm font-bold text-blue-700">
              <CheckIcon className="h-4 w-4" /> في السلة
            </span>
            <span className="btn-gold !rounded-full !px-6 !py-2.5 text-sm">
              إتمام الطلب
            </span>
          </Link>
        ) : (
          <div className="mx-auto flex max-w-md items-center justify-between gap-3 rounded-full border border-navy-950/10 bg-white/95 px-3 py-2 shadow-luxe backdrop-blur">
            <div className="flex-shrink-0 pr-1">
              <PriceTag value={displayPrice} oldValue={effectiveOldPrice} />
            </div>
            <button
              onClick={add}
              disabled={!canAdd}
              className="flex items-center justify-center gap-2 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition active:bg-blue-700 disabled:opacity-50"
            >
              <BagIcon className="h-4 w-4" /> أضف للسلة
            </button>
          </div>
        )}
      </div>

      {/* Lightbox */}
      {lightbox && galleryImages[activeImg] && (
        <div
          onClick={() => setLightbox(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
        >
          <button
            type="button"
            onClick={() => setLightbox(false)}
            className="absolute right-4 top-4 z-[120] grid h-11 w-11 place-items-center rounded-full bg-white/15 text-xl text-white hover:bg-white/30"
            aria-label="إغلاق"
          >
            ✕
          </button>
          <div
            className="relative h-full max-h-[85vh] w-full max-w-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <Image
              src={galleryImages[activeImg]}
              alt={product.name}
              fill
              sizes="100vw"
              priority
              unoptimized
              className="object-contain"
            />
          </div>
          {galleryImages.length > 1 && (
            <div
              className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2"
              onClick={(e) => e.stopPropagation()}
            >
              {galleryImages.map((src, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImg(i)}
                  className={`relative h-14 w-14 overflow-hidden rounded-lg border-2 ${
                    i === activeImg ? "border-gold" : "border-white/30"
                  }`}
                >
                  <Image
                    src={src}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function RelatedItem({ product }: { product: Product }) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);
  const isUnique = !!product.size || !!product.musarType;
  const hasChoices =
    (product.options?.length || 0) > 0 ||
    !!product.boxPrice ||
    (product.variants?.length || 0) > 0 ||
    product.boxContentType === "choice" ||
    product.boxContentType === "fixed" ||
    (product.boxItems?.length || 0) > 0;
  const pct = discountPct(product.price, product.oldPrice);

  if (isUnique && items.some((i) => i.productId === product.id)) return null;

  const onAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (hasChoices) return;
    addItem({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.images[0],
      selectedOptions: product.size ? { المقاس: product.size } : undefined,
      unique: !!product.size || !!product.musarType,
      musar: !!product.musarType,
      freeDelivery: !!product.freeDelivery,
      freeDeliveryHome: !!product.freeDeliveryHome,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <Link
      href={`/products/${product.id}`}
      className="group relative w-36 flex-none rounded-2xl border border-navy-950/10 bg-white p-2.5 transition hover:border-blue-400 hover:shadow-md"
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-navy-50">
        {product.images[0] && (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="150px"
            className="object-cover"
          />
        )}
        {pct > 0 && (
          <span className="absolute right-1.5 top-1.5 rounded-md bg-blue-500 px-1.5 py-0.5 text-[10px] font-extrabold text-white">
            وفّر {pct}%
          </span>
        )}
        <button
          onClick={onAdd}
          aria-label="أضف للسلة"
          className={`absolute bottom-1.5 left-1.5 grid h-8 w-8 place-items-center rounded-full text-white shadow transition ${
            added ? "bg-blue-600" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {added ? (
            <CheckIcon className="h-4 w-4" />
          ) : (
            <PlusIcon className="h-4 w-4" />
          )}
        </button>
      </div>
      <h3 className="mt-2 line-clamp-2 text-xs font-semibold text-navy-900">
        {product.name}
      </h3>
      <div className="mt-1">
        <PriceTag value={product.price} oldValue={product.oldPrice} />
      </div>
    </Link>
  );
}
