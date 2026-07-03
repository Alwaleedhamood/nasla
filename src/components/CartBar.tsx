"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { CartIcon, RiyalIcon, ChevronLeft } from "./icons";

export default function CartBar() {
  const pathname = usePathname();
  const { count, total } = useCart();

  // مخفي إذا السلة فارغة، أو في صفحة السلة، أو صفحة تفاصيل منتج (لها شريطها الخاص)
  const onProductDetail =
    pathname.startsWith("/products/") && pathname !== "/products";
  const hidden =
    count === 0 || pathname === "/cart" || onProductDetail;

  if (hidden) return null;

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 px-4 md:bottom-6">
      <Link
        href="/cart"
        className="pointer-events-auto mx-auto flex max-w-md items-center justify-between gap-2 rounded-xl border border-gold/30 bg-white px-2.5 py-1.5 shadow-luxe transition hover:shadow-gold"
      >
        <span className="flex items-center gap-2">
          <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-gold text-white">
            <CartIcon className="h-4 w-4" />
            <span className="absolute -left-1.5 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-navy-950 px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          </span>
          <span className="flex items-baseline gap-1 font-bold text-navy-950">
            {formatPrice(total)} <RiyalIcon />
          </span>
        </span>
        <span className="btn-gold !px-4 !py-1.5 text-xs">
          إتمام الطلب
          <ChevronLeft className="h-3.5 w-3.5" />
        </span>
      </Link>
    </div>
  );
}
