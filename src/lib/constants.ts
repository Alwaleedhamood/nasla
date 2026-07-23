export const KUMA_CATEGORY_SLUG = "kuma";

// التوصيل
export type DeliveryMethod = "office" | "home";
export const DELIVERY_OFFICE_FEE = 1; // التوصيل إلى المكتب
export const DELIVERY_HOME_FEE = 2; // التوصيل إلى المنزل
export const DELIVERY_LABELS: Record<DeliveryMethod, string> = {
  office: "التوصيل إلى المكتب",
  home: "التوصيل إلى المنزل",
};

// مقاسات الكمة العمانية القياسية
export const KUMA_SIZES = [
  "مقاس ١٠ وربع",
  "مقاس ١٠ ونص",
  "مقاس ١١ الا ربع",
  "مقاس ١١",
  "مقاس ١١ وربع",
  "مقاس ١١ ونص",
];

// العصي: خيار التغليف (مع/بدون بوكس)
export const CANES_CATEGORY_SLUG = "canes";
export const BOX_OPTION_NAME = "التغليف";
export const BOX_WITH = "مع بوكس";
export const BOX_WITHOUT = "بدون بوكس";

// البوسكات (البوكسات): بوكس هدايا يضم عدة منتجات
export const BOSKAT_CATEGORY_SLUG = "boskat";

// المصار: أشكال/ألوان بنفس السعر
export const MUSAR_CATEGORY_SLUG = "musar";
export const VARIANT_OPTION_NAME = "الشكل";

// أنواع المصار (تُعرض كفلتر مثل مقاسات الكمة)
export const MUSAR_TYPES = [
  "باشمينا",
  "نص ترمة",
  "سوبر ترمة نقشة صغيرة",
  "سوبر ترمة نقشة متوسطة",
  "سوبر ترمة نقشة كبيرة",
  "قلم كاري سوبر ترمة",
];

// وصف افتراضي لكل قسم (يُعبّأ تلقائيًا عند إضافة منتج، ويمكن تعديله)
export const DEFAULT_DESCRIPTIONS: Record<
  string,
  { shortDescription: string; description: string }
> = {
  kuma: {
    shortDescription: "كمّة عمانية مصنوعة يدويًا بخامة فاخرة وتطريز دقيق",
    description:
      "كمّة عمانية أصيلة مصنوعة يدويًا من أجود الخامات، بتطريز دقيق ونقوش راقية. قطعة فريدة بمقاس واحد.",
  },
  musar: {
    shortDescription: "مصار عماني فاخر — متوفر بعدة ألوان/أشكال بنفس السعر",
    description:
      "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
  },
  watches: {
    shortDescription: "ساعة أنيقة تليق بالرجل العصري",
    description:
      "ساعة فاخرة بتصميم أنيق وخامات عالية الجودة، مناسبة للمناسبات والاستخدام اليومي.",
  },
  canes: {
    shortDescription: "عصا فاخرة أنيقة — متوفرة مع بوكس أو بدونه",
    description:
      "عصا فاخرة بتصميم راقٍ وخامة متينة. متوفرة مع بوكس هدية أو بدونه.",
  },
  boskat: {
    shortDescription: "بوسكات فاخر بتصميم أنيق",
    description: "بوسكات فاخر بخامة راقية وتصميم أنيق يناسب الرجل العصري.",
  },
  wallets: {
    shortDescription: "محفظة جلدية فاخرة بتصميم عصري",
    description:
      "محفظة جلدية فاخرة بخامة عالية الجودة وتصميم عملي أنيق, تتسع للبطاقات والنقود.",
  },
  pens: {
    shortDescription: "قلم فاخر بتصميم أنيق وكتابة سلسة",
    description:
      "قلم فاخر بخامة راقية وتصميم أنيق، يمنحك كتابة سلسة ولمسة من الرقي. هدية مثالية.",
  },
  fabric: {
    shortDescription: "قماش فاخر بخامة راقية ونعومة مميزة",
    description:
      "قماش فاخر بخامة راقية ونعومة عالية، مناسب للتفصيل الأنيق. جودة ممتازة تدوم طويلًا.",
  },
};
