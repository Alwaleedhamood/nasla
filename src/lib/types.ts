export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  image?: string;
  freeDelivery?: boolean; // عرض: توصيل مجاني إلى المكتب لكل منتجات هذا القسم
  freeDeliveryHome?: boolean; // عرض: توصيل مجاني إلى المنزل لكل منتجات هذا القسم
  createdAt: number;
}

export interface ProductOption {
  name: string; // e.g. "اللون" أو "الحجم"
  values: string[]; // e.g. ["أسود", "ذهبي"]
}

// المصار: شكل/لون له صورة، بنفس سعر المنتج
export interface ProductVariant {
  label: string; // اسم اللون/الشكل
  image: string; // صورة الشكل
}

// محتوى البوكس: مرجع لمنتج داخل البوكس بالـ id (وليس بالاسم) + الكمية
export interface BoxItem {
  productId: string;
  quantity: number;
}

// نوع محتوى البوكس: ثابت (يحدده المدير) أو يختاره العميل من قائمة مسموحة
export type BoxContentType = "fixed" | "choice";
// طريقة حساب سعر البوكس: سعر ثابت للبوكس، أو مجموع أسعار محتوياته
export type BoxPriceType = "fixed" | "sum";

// خيار بسعر إضافي داخل البوكس (مثل: ترقية نوع المصار)
// price = المبلغ الإضافي الذي يُضاف لسعر البوكس (0 = مشمول في السعر)
export interface BoxOptionChoice {
  label: string;
  price: number;
}
// مجموعة خيارات (مثل: "نوع المصار") — يختار العميل واحدًا منها
export interface BoxOption {
  name: string;
  choices: BoxOptionChoice[];
}

export interface Product {
  id: string;
  name: string;
  categoryId: string;
  price: number;
  oldPrice?: number;
  shortDescription?: string;
  description?: string;
  images: string[];
  options?: ProductOption[];
  size?: string; // مقاس فردي (يُستخدم للكمة)
  musarType?: string; // نوع المصار (يُستخدم كفلتر مثل مقاس الكمة)
  boxPrice?: number; // السعر مع البوكس (يُستخدم للعصي) — price بدون بوكس
  variants?: ProductVariant[]; // أشكال/ألوان بنفس السعر (يُستخدم للمصار)
  // ——— محتويات البوكس (قسم البوسكات) ———
  boxItems?: BoxItem[]; // المنتجات داخل البوكس (ثابتة) أو المسموح الاختيار منها
  boxContentType?: BoxContentType; // ثابت أو قابل لاختيار العميل
  requiredSelectionCount?: number; // عدد المنتجات التي يجب على العميل اختيارها (choice)
  boxPriceType?: BoxPriceType; // ثابت أو محسوب من المنتجات المختارة
  boxOptions?: BoxOption[]; // خيارات بسعر إضافي (مثل نوع المصار: نص ترمة مشمول، سوبر ترمة +10)
  freeDelivery?: boolean; // توصيل مجاني إلى المكتب لهذا المنتج
  freeDeliveryHome?: boolean; // توصيل مجاني إلى المنزل لهذا المنتج
  featured?: boolean;
  inStock?: boolean;
  createdAt: number;
}

// عنصر ضمن محتويات البوكس كما يُحفظ في السلة/الطلب (لقطة وقت الطلب)
export interface BoxLineItem {
  productId: string;
  name: string;
  quantity: number;
  image?: string;
  price?: number; // سعر المنتج المفرد وقت الطلب (اختياري)
  categoryId?: string; // قسم المنتج (لتجميع الاختيار حسب الأقسام)
  categoryName?: string; // اسم القسم (للعرض عند الاختيار)
}

export interface Ad {
  id: string;
  title: string;
  subtitle?: string;
  image?: string;
  link?: string;
  badge?: string;
  active: boolean;
  createdAt: number;
}

export type OrderStatus = "new" | "processing" | "completed" | "cancelled";

export interface OrderItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  selectedOptions?: Record<string, string>;
  boxItems?: BoxLineItem[]; // محتويات البوكس وقت الطلب (إن كان المنتج بوكسًا)
}

export interface Order {
  id: string;
  items: OrderItem[];
  subtotal?: number; // إجمالي المنتجات قبل التوصيل
  deliveryMethod?: "office" | "home";
  deliveryFee?: number;
  total: number;
  phone: string;
  address: string;
  notes?: string;
  status: OrderStatus;
  createdAt: number;
}

// نوع المصار المُدار: له سعر واحد (وتخفيض اختياري) يُطبّق على كل منتجاته
export interface MusarType {
  name: string;
  price: number;
  oldPrice?: number; // السعر قبل الخصم (اختياري)
}

export interface Database {
  categories: Category[];
  products: Product[];
  ads: Ad[];
  orders: Order[];
  musarTypes?: MusarType[]; // أنواع المصار المُدارة (مثل أقسام فرعية بسعر موحّد)
}

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  new: "جديد",
  processing: "قيد التجهيز",
  completed: "مكتمل",
  cancelled: "ملغي",
};
