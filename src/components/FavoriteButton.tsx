"use client";

import { Product } from "@/lib/types";
import { useFavorites } from "@/context/FavoritesContext";
import { HeartIcon } from "./icons";

export default function FavoriteButton({
  product,
  className = "",
  inactiveClassName = "text-navy-400 hover:text-red-500",
}: {
  product: Product;
  className?: string;
  inactiveClassName?: string;
}) {
  const { isFavorite, toggle } = useFavorites();
  const active = isFavorite(product.id);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggle(product);
      }}
      aria-label={active ? "إزالة من المفضلة" : "أضف إلى المفضلة"}
      aria-pressed={active}
      className={`grid place-items-center transition ${
        active ? "text-red-500" : inactiveClassName
      } ${className}`}
    >
      <HeartIcon
        className="h-5 w-5"
        fill={active ? "currentColor" : "none"}
      />
    </button>
  );
}
