import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getBoxContents,
  getCategoryMap,
  getProductById,
  getProducts,
} from "@/lib/data";
import ProductDetails from "@/components/ProductDetails";
import { ChevronLeft } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function ProductPage({
  params,
}: {
  params: { id: string };
}) {
  const product = await getProductById(params.id);
  if (!product) notFound();

  const catMap = await getCategoryMap();
  const category = catMap.get(product.categoryId);

  // محتويات البوكس (إن كان المنتج بوكسًا)
  const boxContents = await getBoxContents(product);

  // «يُشترى معه عادة»: منتجات من أقسام أخرى، متنوّعة (بالتناوب بين الأقسام)
  const others = (await getProducts()).filter(
    (p) => p.id !== product.id && p.categoryId !== product.categoryId
  );
  const byCat = new Map<string, typeof others>();
  for (const p of others) {
    const list = byCat.get(p.categoryId) || [];
    list.push(p);
    byCat.set(p.categoryId, list);
  }
  const groups = Array.from(byCat.values());
  const related: typeof others = [];
  for (let i = 0; related.length < 10 && groups.some((g) => g[i]); i++) {
    for (const g of groups) {
      if (g[i]) related.push(g[i]);
      if (related.length >= 10) break;
    }
  }

  return (
    <div className="container-app py-8">
      <nav className="mb-6 flex items-center gap-1 text-sm text-navy-400">
        <Link href="/" className="hover:text-gold-dark">
          الرئيسية
        </Link>
        <ChevronLeft className="h-4 w-4" />
        <Link href="/products" className="hover:text-gold-dark">
          المنتجات
        </Link>
        <ChevronLeft className="h-4 w-4" />
        <span className="text-navy-700">{product.name}</span>
      </nav>

      <ProductDetails
        product={product}
        categoryName={category?.name}
        related={related}
        boxContents={boxContents}
      />
    </div>
  );
}
