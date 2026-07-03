import Link from "next/link";
import Image from "next/image";
import { getActiveAds, getCategories, getCategoryMap, getProducts } from "@/lib/data";
import CategoryCard from "@/components/CategoryCard";
import ProductCard from "@/components/ProductCard";
import AdsCarousel from "@/components/AdsCarousel";
import Logo from "@/components/Logo";
import { ChevronLeft } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [categories, ads, featured, catMap] = await Promise.all([
    getCategories(),
    getActiveAds(),
    getProducts({ featured: true }),
    getCategoryMap(),
  ]);

  return (
    <div className="bg-luxe">
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-navy-950/10">
        <div className="absolute inset-0 bg-hero-radial" />
        <Image
          src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1600&q=80"
          alt="نصلة"
          fill
          priority
          className="object-cover opacity-10"
        />
        <div className="absolute inset-0 bg-gradient-to-l from-white via-white/90 to-white/70" />
        <div className="container-app relative py-16 sm:py-24">
          <Logo variant="full" className="mb-6 w-16 sm:w-20" />
          <span className="badge border border-gold/50 bg-gold/5 text-gold-dark">
            ✦ أصالة • فخامة • رجولة
          </span>
          <h1 className="mt-5 max-w-2xl font-display text-4xl font-bold leading-tight text-navy-950 sm:text-6xl">
            مستلزمات رجالية
            <br />
            تليق بمكانتك
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-navy-600 sm:text-lg">
            تشكيلة مختارة من الكمة، المصار، الساعات، العصي، البوسكات والمحافظ.
            قطع راقية مستوحاة من عمق التراث العماني.
          </p>
        </div>
      </section>

      {/* ADS / OFFERS */}
      {ads.length > 0 && (
        <section className="container-app relative z-10 py-10">
          <SectionHeader title="العروض" subtitle="خصومات ومناسبات" />
          <div className="mt-6">
            <AdsCarousel ads={ads} />
          </div>
        </section>
      )}

      {/* CATEGORIES */}
      <section className="container-app py-14">
        <SectionHeader title="تسوّق حسب القسم" subtitle="اختر ما يناسب ذوقك" />
        <div className="mt-7 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((c) => (
            <CategoryCard key={c.id} category={c} />
          ))}
        </div>
      </section>

      {/* FEATURED PRODUCTS */}
      <section className="container-app pb-16">
        <SectionHeader
          title="منتجات مميزة"
          subtitle="مختارات نصلة"
          action={{ href: "/products", label: "عرض الكل" }}
        />
        <div className="mt-7 grid grid-cols-2 gap-4 lg:grid-cols-4">
          {featured.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              categoryName={catMap.get(p.categoryId)?.name}
            />
          ))}
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-navy-950/10 bg-navy-50">
        <div className="container-app grid gap-6 py-10 sm:grid-cols-3">
          {[
            { t: "جودة فاخرة", d: "خامات مختارة بعناية" },
            { t: "طلب بدون تسجيل", d: "اطلب بسهولة وسرعة" },
            { t: "توصيل لكل عُمان", d: "نصل إليك أينما كنت" },
          ].map((f) => (
            <div key={f.t} className="text-center">
              <h4 className="font-bold text-gold-dark">{f.t}</h4>
              <p className="mt-1 text-sm text-navy-500">{f.d}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function SectionHeader({
  title,
  subtitle,
  action,
}: {
  title: string;
  subtitle?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex items-end justify-between gap-4">
      <div>
        {subtitle && (
          <span className="text-sm font-semibold text-gold-dark">{subtitle}</span>
        )}
        <h2 className="font-display text-2xl font-bold text-navy-950 sm:text-3xl">
          {title}
        </h2>
      </div>
      {action && (
        <Link
          href={action.href}
          className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-semibold text-gold-dark hover:underline"
        >
          {action.label} <ChevronLeft className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}
