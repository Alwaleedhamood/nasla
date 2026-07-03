import { Suspense } from "react";
import {
  getCategories,
  getCategoryMap,
  getMusarTypes,
  getProducts,
} from "@/lib/data";
import ProductCard from "@/components/ProductCard";
import ProductFilters from "@/components/ProductFilters";
import { BagIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: {
    category?: string;
    search?: string;
    size?: string;
    type?: string;
  };
}) {
  const category = searchParams.category;
  const search = searchParams.search;
  const size = searchParams.size;
  const musarType = searchParams.type;

  const [categories, products, catMap, musarTypes] = await Promise.all([
    getCategories(),
    getProducts({ category, search, size, musarType }),
    getCategoryMap(),
    getMusarTypes(),
  ]);

  const activeCat = category
    ? categories.find((c) => c.slug === category)
    : null;

  return (
    <div className="container-app py-8">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-navy-950">
          {activeCat ? activeCat.name : "جميع المنتجات"}
        </h1>
        <p className="mt-1 text-sm text-navy-500">
          {search
            ? `نتائج البحث عن: "${search}"`
            : "تصفّح تشكيلتنا الفاخرة واختر ما يناسبك"}
        </p>
      </div>

      <Suspense fallback={<div className="h-24" />}>
        <ProductFilters
          categories={categories}
          musarTypes={musarTypes.map((t) => t.name)}
        />
      </Suspense>

      <div className="mt-6 text-sm text-navy-400">
        {products.length} منتج
      </div>

      {products.length === 0 ? (
        <div className="mt-10 flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-950/15 py-20 text-center">
          <BagIcon className="h-12 w-12 text-navy-300" />
          <p className="mt-4 text-navy-800">لا توجد منتجات مطابقة</p>
          <p className="mt-1 text-sm text-navy-500">
            جرّب تغيير القسم أو كلمة البحث
          </p>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {products.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              categoryName={catMap.get(p.categoryId)?.name}
            />
          ))}
        </div>
      )}
    </div>
  );
}
