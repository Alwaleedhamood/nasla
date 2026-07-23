"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import { Product } from "@/lib/types";
import { useCart } from "@/context/CartContext";
import Price from "./Price";
import FavoriteButton from "./FavoriteButton";
import { BagIcon, CheckIcon } from "./icons";

export default function ProductCard({
  product,
  categoryName,
}: {
  product: Product;
  categoryName?: string;
}) {
  const { addItem, items } = useCart();
  const [added, setAdded] = useState(false);
  const isUnique = !!product.size || !!product.musarType;
  const isBox =
    product.boxContentType === "choice" ||
    product.boxContentType === "fixed" ||
    (product.boxItems?.length || 0) > 0;
  const hasChoices =
    (product.options?.length || 0) > 0 ||
    !!product.boxPrice ||
    (product.variants?.length || 0) > 0 ||
    isBox;

  // القطع الفريدة (كمة/مصار) تختفي من العرض بمجرد إضافتها للسلة، وترجع عند حذفها
  const hiddenUnique =
    isUnique && items.some((i) => i.productId === product.id);
  if (hiddenUnique) return null;

  const onAdd = () => {
    if (hasChoices) return; // require choosing on details page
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
    setTimeout(() => setAdded(false), 1400);
  };

  return (
    <div className="card group relative flex flex-col overflow-hidden transition hover:border-gold/40 hover:shadow-luxe">
      <FavoriteButton
        product={product}
        inactiveClassName="text-white hover:text-red-500"
        className="absolute left-3 top-3 z-10 h-8 w-8 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
      />
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-square overflow-hidden bg-navy-50"
      >
        {product.images[0] ? (
          <Image
            src={product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 768px) 50vw, 25vw"
            className="object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="grid h-full place-items-center text-navy-300">
            لا توجد صورة
          </div>
        )}
        {product.oldPrice && product.oldPrice > product.price && (
          <span className="badge absolute right-3 top-3 bg-red-500 text-white">
            عرض
          </span>
        )}
        {product.inStock === false && (
          <span className="badge absolute bottom-3 left-3 bg-navy-900 text-white">
            نفذت الكمية
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-1 flex items-center gap-2">
          {categoryName && (
            <span className="text-xs font-medium text-gold-dark">
              {categoryName}
            </span>
          )}
          {product.size && (
            <span className="badge bg-navy-50 px-2 py-0.5 text-[10px] text-navy-700">
              {product.size}
            </span>
          )}
          {product.musarType && (
            <span className="badge bg-navy-50 px-2 py-0.5 text-[10px] text-navy-700">
              {product.musarType}
            </span>
          )}
        </div>
        <Link href={`/products/${product.id}`}>
          <h3 className="line-clamp-1 font-semibold text-navy-950 hover:text-gold-dark">
            {product.name}
          </h3>
        </Link>
        {product.shortDescription && (
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-navy-500">
            {product.shortDescription}
          </p>
        )}

        <div className="mt-3 flex items-center justify-between gap-2">
          <Price value={product.price} oldValue={product.oldPrice} />
        </div>

        <div className="mt-3">
          {hasChoices ? (
            <Link
              href={`/products/${product.id}`}
              className="btn-outline w-full !py-2.5"
            >
              <BagIcon className="h-4 w-4" />
              {isBox ? "اطلب البوكس" : "اختر الخيارات"}
            </Link>
          ) : (
            <button
              onClick={onAdd}
              disabled={product.inStock === false}
              className={`w-full !py-2.5 ${added ? "btn-dark" : "btn-gold"}`}
            >
              {added ? (
                <>
                  <CheckIcon className="h-4 w-4" /> تمت الإضافة
                </>
              ) : (
                <>
                  <BagIcon className="h-4 w-4" /> إضافة للطلب
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
