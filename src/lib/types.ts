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
  freeDelivery?: boolean; // توصيل مجاني إلى المكتب لهذا المنتج
  freeDeliveryHome?: boolean; // توصيل مجاني إلى المنزل لهذا المنتج
  featured?: boolean;
  inStock?: boolean;
  createdAt: number;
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
