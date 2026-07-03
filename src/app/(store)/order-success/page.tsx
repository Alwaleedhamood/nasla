import Link from "next/link";
import { CheckIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default function OrderSuccessPage({
  searchParams,
}: {
  searchParams: { id?: string };
}) {
  return (
    <div className="container-app py-20">
      <div className="mx-auto flex max-w-lg flex-col items-center text-center">
        <div className="grid h-24 w-24 place-items-center rounded-full bg-gradient-to-br from-gold-light to-gold-dark shadow-gold">
          <CheckIcon className="h-12 w-12 text-navy-950" />
        </div>
        <h1 className="mt-8 font-display text-3xl font-bold text-navy-950">
          تم استلام طلبك بنجاح
        </h1>
        <p className="mt-3 text-lg text-navy-600">
          سيتم التواصل معك قريباً.
        </p>
        {searchParams.id && (
          <p className="mt-2 text-sm text-navy-400">
            رقم الطلب: <span className="text-gold">{searchParams.id}</span>
          </p>
        )}
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/products" className="btn-gold !px-7">
            متابعة التسوّق
          </Link>
          <Link href="/" className="btn-outline !px-7">
            العودة للرئيسية
          </Link>
        </div>
      </div>
    </div>
  );
}
