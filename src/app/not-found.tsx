import Link from "next/link";

export default function NotFound() {
  return (
    <div className="bg-luxe grid min-h-screen place-items-center px-4 text-center">
      <div>
        <div className="font-display text-7xl font-bold gold-text">404</div>
        <h1 className="mt-4 text-xl font-bold text-navy-950">الصفحة غير موجودة</h1>
        <p className="mt-2 text-navy-500">
          عذراً، لم نتمكن من العثور على ما تبحث عنه.
        </p>
        <Link href="/" className="btn-gold mt-6 inline-flex !px-7">
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
}
