"use client";

import Link from "next/link";
import { useFavorites } from "@/context/FavoritesContext";
import ProductCard from "@/components/ProductCard";
import { HeartIcon } from "@/components/icons";

export default function FavoritesPage() {
  const { items, count, clear } = useFavorites();

  return (
    <div className="container-app py-10">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <span className="text-sm font-semibold text-gold-dark">
            قائمتك المختارة
          </span>
          <h1 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
            المفضلة {count > 0 && `(${count})`}
          </h1>
        </div>
        {count > 0 && (
          <button
            onClick={clear}
            className="text-sm font-semibold text-navy-500 hover:text-red-500"
          >
            مسح الكل
          </button>
        )}
      </div>

      {count === 0 ? (
        <div className="grid place-items-center rounded-2xl border border-dashed border-navy-950/15 bg-white py-20 text-center">
          <HeartIcon className="mb-4 h-12 w-12 text-navy-300" />
          <h2 className="text-lg font-bold text-navy-800">
            لا توجد منتجات في المفضلة
          </h2>
          <p className="mt-1 max-w-sm text-sm text-navy-500">
            تصفّح المنتجات واضغط على القلب ♥ لإضافة ما يعجبك هنا، ثم اختر منها
            وقت الطلب.
          </p>
          <Link href="/products" className="btn-gold mt-6 !px-6 !py-3">
            تصفّح المنتجات
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {items.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
