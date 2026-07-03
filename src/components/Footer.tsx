import Link from "next/link";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-navy-950/10 bg-navy-50">
      <div className="container-app grid gap-8 py-12 sm:grid-cols-2 md:grid-cols-4">
        <div className="sm:col-span-2 md:col-span-1">
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-500">
            نصلة — رمز الأصالة والرجولة. مستلزمات رجالية فاخرة مستوحاة من عمق
            التراث العماني.
          </p>
        </div>

        <div>
          <h4 className="mb-3 font-semibold text-gold-dark">الأقسام</h4>
          <ul className="space-y-2 text-sm text-navy-600">
            <li><Link href="/products?category=kuma" className="hover:text-gold-dark">الكمة</Link></li>
            <li><Link href="/products?category=musar" className="hover:text-gold-dark">المصار</Link></li>
            <li><Link href="/products?category=watches" className="hover:text-gold-dark">الساعات</Link></li>
            <li><Link href="/products?category=canes" className="hover:text-gold-dark">العصي</Link></li>
            <li><Link href="/products?category=boskat" className="hover:text-gold-dark">البوسكات</Link></li>
            <li><Link href="/products?category=wallets" className="hover:text-gold-dark">المحافظ</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-semibold text-gold-dark">روابط سريعة</h4>
          <ul className="space-y-2 text-sm text-navy-600">
            <li><Link href="/" className="hover:text-gold-dark">الرئيسية</Link></li>
            <li><Link href="/products" className="hover:text-gold-dark">جميع المنتجات</Link></li>
            <li><Link href="/cart" className="hover:text-gold-dark">سلة الطلب</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-semibold text-gold-dark">تواصل معنا</h4>
          <ul className="space-y-2 text-sm text-navy-600">
            <li>سلطنة عُمان</li>
            <li>
              <a
                href="https://wa.me/96894548795"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold-dark"
              >
                واتساب: 94548795
              </a>
            </li>
            <li>
              <a
                href="https://instagram.com/nasla.omn"
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-gold-dark"
              >
                إنستغرام: nasla.omn@
              </a>
            </li>
            <li>متوفر التوصيل لجميع المناطق</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-navy-950/10">
        <div className="container-app flex flex-col items-center justify-between gap-2 py-4 text-xs text-navy-400 sm:flex-row">
          <span>© {new Date().getFullYear()} نصلة. جميع الحقوق محفوظة.</span>
          <span>صُنع بكل فخر في عُمان</span>
        </div>
      </div>
    </footer>
  );
}
