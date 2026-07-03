"use client";

import Link from "next/link";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import { useFavorites } from "@/context/FavoritesContext";
import Logo from "./Logo";
import { CartIcon, MenuIcon, CloseIcon, SearchIcon, HeartIcon } from "./icons";

const NAV = [
  { href: "/", label: "الرئيسية" },
  { href: "/products", label: "المنتجات" },
  { href: "/products?category=kuma", label: "الكمة" },
  { href: "/products?category=musar", label: "المصار" },
  { href: "/products?category=watches", label: "الساعات" },
  { href: "/products?category=wallets", label: "المحافظ" },
];

export default function Header() {
  const { count } = useCart();
  const { count: favCount } = useFavorites();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const router = useRouter();
  const pathname = usePathname();

  const submitSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/products?search=${encodeURIComponent(search.trim())}`);
    setOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-navy-950/10 bg-white/85 backdrop-blur-md">
      <div className="container-app flex h-16 items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            className="btn-ghost !px-2 !py-2 md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="القائمة"
          >
            {open ? (
              <CloseIcon className="h-6 w-6" />
            ) : (
              <MenuIcon className="h-6 w-6" />
            )}
          </button>
          <Logo />
        </div>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.label}
              href={item.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition hover:text-gold-dark ${
                pathname === item.href ? "text-gold-dark" : "text-navy-700"
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <form
            onSubmit={submitSearch}
            className="hidden items-center lg:flex"
          >
            <div className="relative">
              <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ابحث عن منتج..."
                className="input !py-2 !pr-9 w-44 focus:w-56"
              />
            </div>
          </form>

          <Link
            href="/favorites"
            className="relative btn-ghost !px-2.5 !py-2"
            aria-label="المفضلة"
          >
            <HeartIcon className="h-5 w-5" />
            {favCount > 0 && (
              <span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-red-500 px-1 text-xs font-bold text-white">
                {favCount}
              </span>
            )}
          </Link>

          <Link
            href="/cart"
            className="relative btn-ghost !px-2.5 !py-2"
            aria-label="السلة"
          >
            <CartIcon className="h-5 w-5" />
            {count > 0 && (
              <span className="absolute -left-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-navy-950 px-1 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-navy-950/10 bg-white md:hidden">
          <div className="container-app py-3">
            <form onSubmit={submitSearch} className="mb-3">
              <div className="relative">
                <SearchIcon className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="ابحث عن منتج..."
                  className="input !pr-9"
                />
              </div>
            </form>
            <div className="grid gap-1">
              {NAV.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="rounded-lg px-3 py-2.5 text-sm font-medium text-navy-700 hover:bg-navy-950/5 hover:text-gold-dark"
                >
                  {item.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
