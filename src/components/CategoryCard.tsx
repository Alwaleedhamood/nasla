import Link from "next/link";
import Image from "next/image";
import { Category } from "@/lib/types";
import { ChevronLeft } from "./icons";

export default function CategoryCard({ category }: { category: Category }) {
  return (
    <Link
      href={`/products?category=${category.slug}`}
      className="group relative block aspect-[4/5] overflow-hidden rounded-2xl border border-white/5"
    >
      {category.image ? (
        <Image
          src={category.image}
          alt={category.name}
          fill
          sizes="(max-width: 768px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-110"
        />
      ) : (
        <div className="h-full w-full bg-navy-100" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-4">
        <h3 className="text-lg font-bold text-white">{category.name}</h3>
        {category.description && (
          <p className="mt-0.5 line-clamp-1 text-xs text-navy-100/80">
            {category.description}
          </p>
        )}
        <span className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-gold opacity-0 transition group-hover:opacity-100">
          تصفّح القسم
          <ChevronLeft className="h-4 w-4" />
        </span>
      </div>
    </Link>
  );
}
