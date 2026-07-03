"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import Logo from "@/components/Logo";
import { MenuIcon, CloseIcon } from "@/components/icons";

const LINKS = [
  { href: "/admin", label: "لوحة المعلومات", exact: true },
  { href: "/admin/orders", label: "الطلبات" },
  { href: "/admin/products", label: "المنتجات" },
  { href: "/admin/categories", label: "الأقسام" },
  { href: "/admin/ads", label: "الإعلانات والعروض" },
];

export default function AdminShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname.startsWith(href);

  const Nav = () => (
    <nav className="space-y-1">
      {LINKS.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          onClick={() => setOpen(false)}
          className={`block rounded-xl px-4 py-2.5 text-sm font-medium transition ${
            isActive(l.href, l.exact)
              ? "bg-gold/10 text-gold-dark"
              : "text-navy-700 hover:bg-navy-950/5"
          }`}
        >
          {l.label}
        </Link>
      ))}
    </nav>
  );

  return (
    <div className="bg-luxe min-h-screen">
      {/* Topbar (mobile) */}
      <div className="sticky top-0 z-30 flex items-center justify-between border-b border-navy-950/10 bg-white/85 px-4 py-3 backdrop-blur md:hidden">
        <Logo size="sm" />
        <button
          onClick={() => setOpen(true)}
          className="btn-ghost !px-2 !py-2"
          aria-label="القائمة"
        >
          <MenuIcon className="h-6 w-6" />
        </button>
      </div>

      <div className="mx-auto flex max-w-7xl gap-6 px-4 py-6">
        {/* Sidebar (desktop) */}
        <aside className="hidden w-60 flex-shrink-0 md:block">
          <div className="card sticky top-6 p-4">
            <div className="mb-6 px-2">
              <Logo />
            </div>
            <Nav />
            <button
              onClick={logout}
              className="btn-dark mt-6 w-full"
            >
              تسجيل الخروج
            </button>
            <Link
              href="/"
              className="mt-2 block rounded-xl px-4 py-2.5 text-center text-sm text-navy-500 hover:text-gold-dark"
            >
              عرض المتجر ↗
            </Link>
          </div>
        </aside>

        {/* Mobile drawer */}
        {open && (
          <div className="fixed inset-0 z-50 md:hidden">
            <div
              className="absolute inset-0 bg-black/60"
              onClick={() => setOpen(false)}
            />
            <div className="absolute inset-y-0 right-0 w-72 max-w-[85%] bg-white p-4 shadow-luxe">
              <div className="mb-6 flex items-center justify-between">
                <Logo size="sm" />
                <button
                  onClick={() => setOpen(false)}
                  className="btn-ghost !px-2 !py-2"
                  aria-label="إغلاق"
                >
                  <CloseIcon className="h-6 w-6" />
                </button>
              </div>
              <Nav />
              <button onClick={logout} className="btn-dark mt-6 w-full">
                تسجيل الخروج
              </button>
              <Link
                href="/"
                className="mt-2 block rounded-xl px-4 py-2.5 text-center text-sm text-navy-500"
              >
                عرض المتجر ↗
              </Link>
            </div>
          </div>
        )}

        {/* Content */}
        <main className="min-w-0 flex-1">{children}</main>
      </div>
    </div>
  );
}
