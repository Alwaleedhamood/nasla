import { Database } from "./types";

export const seedDatabase: Database = {
  "categories": [
    {
      "id": "cat_kuma",
      "name": "الكمة",
      "slug": "kuma",
      "description": "كمة عمانية مطرزة بأجود الخامات",
      "image": "/products/kuma-01.png",
      "createdAt": 1719000000000
    },
    {
      "id": "cat_musar",
      "name": "المصار",
      "slug": "musar",
      "description": "مصار فاخر بنقوش راقية",
      "image": "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=800&q=80",
      "createdAt": 1719000001000
    },
    {
      "id": "cat_watches",
      "name": "الساعات",
      "slug": "watches",
      "description": "ساعات أنيقة تليق بالرجل العصري",
      "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80",
      "createdAt": 1719000002000
    },
    {
      "id": "cat_canes",
      "name": "العصي",
      "slug": "canes",
      "description": "عصي فاخرة بتفاصيل مميزة",
      "image": "/products/cane-01.png",
      "createdAt": 1719000003000
    },
    {
      "id": "cat_boskat",
      "name": "البوسكات",
      "slug": "boskat",
      "description": "بوسكات راقية بتصاميم مختارة",
      "image": "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=800&q=80",
      "createdAt": 1719000004000
    },
    {
      "id": "cat_wallets",
      "name": "المحافظ",
      "slug": "wallets",
      "description": "محافظ جلدية فاخرة",
      "image": "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80",
      "createdAt": 1719000005000
    },
    {
      "id": "cat_pens",
      "name": "الأقلام",
      "slug": "pens",
      "description": "أقلام فاخرة بتصاميم أنيقة",
      "image": "https://images.unsplash.com/photo-1583485088034-697b5bc54ccd?auto=format&fit=crop&w=800&q=80",
      "createdAt": 1719000006000
    },
    {
      "id": "cat_fabric",
      "name": "القماش",
      "slug": "fabric",
      "description": "أقمشة فاخرة بخامات راقية",
      "image": "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=800&q=80",
      "createdAt": 1719000007000
    }
  ],
  "products": [
    {
      "id": "prod_3",
      "name": "ساعة كلاسيكية ذهبية",
      "categoryId": "cat_watches",
      "price": 120,
      "oldPrice": 150,
      "shortDescription": "تصميم كلاسيكي بلمسة ذهبية",
      "description": "ساعة يد كلاسيكية بإطار ذهبي وحركة دقيقة، تجمع بين الفخامة والأناقة لتكون القطعة المثالية لإطلالتك.",
      "images": [
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1000&q=80"
      ],
      "options": [
        {
          "name": "اللون",
          "values": [
            "ذهبي",
            "فضي",
            "أسود"
          ]
        }
      ],
      "featured": true,
      "inStock": true,
      "createdAt": 1719000012000
    },
    {
      "id": "prod_5",
      "name": "بوسكة فاخرة",
      "categoryId": "cat_boskat",
      "price": 35,
      "shortDescription": "تصميم راقٍ بخامة مميزة",
      "description": "بوسكة بتصميم راقٍ وخامة مميزة، اختيار مثالي لإطلالة متكاملة.",
      "images": [
        "https://images.unsplash.com/photo-1547887538-e3a2f32cb1cc?auto=format&fit=crop&w=1000&q=80"
      ],
      "featured": true,
      "inStock": true,
      "createdAt": 1719000014000
    },
    {
      "id": "prod_6",
      "name": "محفظة جلدية فاخرة",
      "categoryId": "cat_wallets",
      "price": 40,
      "oldPrice": 55,
      "shortDescription": "جلد طبيعي بدرجات الذهبي",
      "description": "محفظة من الجلد الطبيعي بتصميم أنيق وعدة جيوب عملية، تجمع بين الفخامة والمتانة.",
      "images": [
        "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=1000&q=80"
      ],
      "options": [
        {
          "name": "اللون",
          "values": [
            "بني",
            "أسود"
          ]
        }
      ],
      "featured": true,
      "inStock": true,
      "createdAt": 1719000015000
    },
    {
      "id": "prod_8",
      "name": "ساعة رياضية أنيقة",
      "categoryId": "cat_watches",
      "price": 95,
      "shortDescription": "أناقة وعملية في تصميم واحد",
      "description": "ساعة رياضية أنيقة مقاومة للماء بتصميم عصري يناسب جميع المناسبات.",
      "images": [
        "https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=1000&q=80"
      ],
      "featured": false,
      "inStock": true,
      "createdAt": 1719000017000
    },
    {
      "id": "prod_kuma_01",
      "name": "كمة عمانية - طوبي بنقوش هندسية",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-01.png"
      ],
      "size": "مقاس ١١",
      "featured": true,
      "inStock": true,
      "createdAt": 1719100001000
    },
    {
      "id": "prod_kuma_02",
      "name": "كمة عمانية - مرجاني مزخرف",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-02.png"
      ],
      "size": "مقاس ١١",
      "featured": true,
      "inStock": true,
      "createdAt": 1719100002000
    },
    {
      "id": "prod_kuma_03",
      "name": "كمة عمانية - وردي مرجاني",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-03.png"
      ],
      "size": "مقاس ١١",
      "featured": true,
      "inStock": true,
      "createdAt": 1719100003000
    },
    {
      "id": "prod_kuma_04",
      "name": "كمة عمانية - أزرق بترولي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-04.png"
      ],
      "size": "مقاس ١١",
      "featured": true,
      "inStock": true,
      "createdAt": 1719100004000
    },
    {
      "id": "prod_kuma_05",
      "name": "كمة عمانية - أخضر زيتي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-05.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100005000
    },
    {
      "id": "prod_kuma_06",
      "name": "كمة عمانية - أبيض وأخضر",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-06.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100006000
    },
    {
      "id": "prod_kuma_07",
      "name": "كمة عمانية - ذهبي بتطريز أبيض",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-07.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100007000
    },
    {
      "id": "prod_kuma_08",
      "name": "كمة عمانية - بيج بنقوش نباتية",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-08.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100008000
    },
    {
      "id": "prod_kuma_09",
      "name": "كمة عمانية - بيج فاتح",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-09.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100009000
    },
    {
      "id": "prod_kuma_10",
      "name": "كمة عمانية - بني فاتح",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-10.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100010000
    },
    {
      "id": "prod_kuma_11",
      "name": "كمة عمانية - بني بتطريز أبيض",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-11.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100011000
    },
    {
      "id": "prod_kuma_12",
      "name": "كمة عمانية - بني وردي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-12.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100012000
    },
    {
      "id": "prod_kuma_13",
      "name": "كمة عمانية - بني عنابي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-13.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100013000
    },
    {
      "id": "prod_kuma_14",
      "name": "كمة عمانية - بني داكن مزخرف",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-14.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100014000
    },
    {
      "id": "prod_kuma_15",
      "name": "كمة عمانية - بني محروق",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-15.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100015000
    },
    {
      "id": "prod_kuma_16",
      "name": "كمة عمانية - بني فحمي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-16.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100016000
    },
    {
      "id": "prod_kuma_17",
      "name": "كمة عمانية - فحمي داكن",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-17.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100017000
    },
    {
      "id": "prod_kuma_18",
      "name": "كمة عمانية - رمادي داكن مزخرف",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-18.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100018000
    },
    {
      "id": "prod_kuma_19",
      "name": "كمة عمانية - رمادي بنقوش نجمية",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-19.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100019000
    },
    {
      "id": "prod_kuma_20",
      "name": "كمة عمانية - رمادي فضي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-20.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100020000
    },
    {
      "id": "prod_kuma_21",
      "name": "كمة عمانية - رمادي بني",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-21.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100021000
    },
    {
      "id": "prod_kuma_22",
      "name": "كمة عمانية - رمادي فاتح",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-22.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100022000
    },
    {
      "id": "prod_kuma_23",
      "name": "كمة عمانية - رمادي بنفسجي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-23.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100023000
    },
    {
      "id": "prod_kuma_24",
      "name": "كمة عمانية - أبيض ورمادي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-24.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100024000
    },
    {
      "id": "prod_kuma_25",
      "name": "كمة عمانية - أحمر طوبي",
      "categoryId": "cat_kuma",
      "price": 25,
      "shortDescription": "كمة عمانية مطرّزة يدويًا بخامة فاخرة",
      "description": "كمة عمانية أصيلة مطرّزة يدويًا بنقوش دقيقة وخيوط عالية الجودة، تجمع بين الأصالة والرقي. مناسبة للمناسبات والاستخدام اليومي.",
      "images": [
        "/products/kuma-25.png"
      ],
      "size": "مقاس ١١",
      "featured": false,
      "inStock": true,
      "createdAt": 1719100025000
    },
    {
      "id": "prod_cane_01",
      "name": "عصا سوداء بمقبض فضي مزخرف",
      "categoryId": "cat_canes",
      "price": 16,
      "shortDescription": "عصا فاخرة بقبضة فضية، تأتي مع بوكس فاخر اختياري",
      "description": "عصا أنيقة بقبضة معدنية فضية منقوشة يدويًا وخامة متينة. متوفرة مع بوكس هدايا فاخر أو بدونه.",
      "images": [
        "/products/cane-01.png"
      ],
      "boxPrice": 20,
      "featured": true,
      "inStock": true,
      "createdAt": 1719200001000
    },
    {
      "id": "prod_cane_02",
      "name": "عصا سوداء بقبضة فضية فاخرة",
      "categoryId": "cat_canes",
      "price": 16,
      "shortDescription": "عصا فاخرة بقبضة فضية، تأتي مع بوكس فاخر اختياري",
      "description": "عصا أنيقة بقبضة معدنية فضية منقوشة يدويًا وخامة متينة. متوفرة مع بوكس هدايا فاخر أو بدونه.",
      "images": [
        "/products/cane-02.png"
      ],
      "boxPrice": 20,
      "featured": true,
      "inStock": true,
      "createdAt": 1719200002000
    },
    {
      "id": "prod_cane_03",
      "name": "عصا خشبية بمقبض فضي كامل",
      "categoryId": "cat_canes",
      "price": 16,
      "shortDescription": "عصا فاخرة بقبضة فضية، تأتي مع بوكس فاخر اختياري",
      "description": "عصا أنيقة بقبضة معدنية فضية منقوشة يدويًا وخامة متينة. متوفرة مع بوكس هدايا فاخر أو بدونه.",
      "images": [
        "/products/cane-03.png"
      ],
      "boxPrice": 20,
      "featured": false,
      "inStock": true,
      "createdAt": 1719200003000
    },
    {
      "id": "prod_cane_04",
      "name": "عصا خشبية بقبضة فضية مزخرفة",
      "categoryId": "cat_canes",
      "price": 16,
      "shortDescription": "عصا فاخرة بقبضة فضية، تأتي مع بوكس فاخر اختياري",
      "description": "عصا أنيقة بقبضة معدنية فضية منقوشة يدويًا وخامة متينة. متوفرة مع بوكس هدايا فاخر أو بدونه.",
      "images": [
        "/products/cane-04.png"
      ],
      "boxPrice": 20,
      "featured": false,
      "inStock": true,
      "createdAt": 1719200004000
    },
    {
      "id": "prod_cane_05",
      "name": "عصا خشبية بمقبض فضي",
      "categoryId": "cat_canes",
      "price": 16,
      "shortDescription": "عصا فاخرة بقبضة فضية، تأتي مع بوكس فاخر اختياري",
      "description": "عصا أنيقة بقبضة معدنية فضية منقوشة يدويًا وخامة متينة. متوفرة مع بوكس هدايا فاخر أو بدونه.",
      "images": [
        "/products/cane-05.png"
      ],
      "boxPrice": 20,
      "featured": false,
      "inStock": true,
      "createdAt": 1719200005000
    },
    {
      "id": "prod_cane_06",
      "name": "عصا خشبية فاتحة بمقبض فضي",
      "categoryId": "cat_canes",
      "price": 16,
      "shortDescription": "عصا فاخرة بقبضة فضية، تأتي مع بوكس فاخر اختياري",
      "description": "عصا أنيقة بقبضة معدنية فضية منقوشة يدويًا وخامة متينة. متوفرة مع بوكس هدايا فاخر أو بدونه.",
      "images": [
        "/products/cane-06.png"
      ],
      "boxPrice": 20,
      "featured": false,
      "inStock": true,
      "createdAt": 1719200006000
    },
    {
      "id": "prod_musar_01",
      "name": "باشمينا",
      "categoryId": "cat_musar",
      "musarType": "باشمينا",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [
        "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1000&q=80"
      ],
      "featured": true,
      "inStock": true,
      "createdAt": 1719300001000,
      "options": [],
      "freeDelivery": true
    },
    {
      "id": "prod_musar_02",
      "name": "نص ترمة",
      "categoryId": "cat_musar",
      "musarType": "نص ترمة",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [
        "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1000&q=80"
      ],
      "featured": true,
      "inStock": true,
      "createdAt": 1719300002000,
      "freeDelivery": true
    },
    {
      "id": "prod_musar_03",
      "name": "سوبر ترمة نقشة صغيرة",
      "categoryId": "cat_musar",
      "musarType": "سوبر ترمة نقشة صغيرة",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [
        "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1000&q=80"
      ],
      "featured": false,
      "inStock": true,
      "createdAt": 1719300003000,
      "oldPrice": 50,
      "freeDelivery": true
    },
    {
      "id": "prod_musar_04",
      "name": "سوبر ترمة نقشة متوسطة",
      "categoryId": "cat_musar",
      "musarType": "سوبر ترمة نقشة متوسطة",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [
        "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1000&q=80"
      ],
      "featured": false,
      "inStock": true,
      "createdAt": 1719300004000,
      "freeDelivery": true
    },
    {
      "id": "prod_musar_05",
      "name": "سوبر ترمة نقشة كبيرة",
      "categoryId": "cat_musar",
      "musarType": "سوبر ترمة نقشة كبيرة",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [
        "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1000&q=80"
      ],
      "featured": false,
      "inStock": true,
      "createdAt": 1719300005000,
      "freeDelivery": true
    },
    {
      "id": "prod_musar_06",
      "name": "قلم كاري سوبر ترمة",
      "categoryId": "cat_musar",
      "musarType": "قلم كاري سوبر ترمة",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [
        "https://images.unsplash.com/photo-1604176354204-9268737828e4?auto=format&fit=crop&w=1000&q=80"
      ],
      "featured": false,
      "inStock": true,
      "createdAt": 1719300006000,
      "freeDelivery": true
    },
    {
      "id": "prod_mr0yq2tybjszn4",
      "name": "نص ترمة نقشة صغيرة ",
      "categoryId": "cat_musar",
      "price": 9,
      "oldPrice": 12,
      "shortDescription": "",
      "description": "",
      "images": [],
      "options": [],
      "variants": [],
      "featured": false,
      "inStock": true,
      "createdAt": 1782843056854
    },
    {
      "id": "prod_mr0z0lu1rnvt7v",
      "name": "نص ترمة نقشة كبيرة",
      "categoryId": "cat_musar",
      "price": 12,
      "oldPrice": 1,
      "shortDescription": "",
      "description": "",
      "images": [],
      "options": [],
      "variants": [],
      "featured": false,
      "inStock": true,
      "createdAt": 1782843548041
    },
    {
      "id": "prod_mr0zdu1tgml2oo",
      "name": "كمة -برتقفالية",
      "categoryId": "cat_kuma",
      "price": 20,
      "oldPrice": 25,
      "shortDescription": "كمّة عمانية مصنوعة يدويًا بخامة فاخرة وتطريز دقيق",
      "description": "كمّة عمانية أصيلة مصنوعة يدويًا من أجود الخامات، بتطريز دقيق ونقوش راقية. قطعة فريدة بمقاس واحد.",
      "images": [
        "/uploads/img_mr0zdltbg85byb.jpg"
      ],
      "options": [],
      "size": "مقاس ١٠ وربع",
      "featured": false,
      "inStock": true,
      "createdAt": 1782844165217
    },
    {
      "id": "prod_mr0zg7xbhjahzm",
      "name": "12",
      "categoryId": "cat_musar",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان/أشكال بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [],
      "options": [],
      "musarType": "باشمينا",
      "variants": [],
      "featured": false,
      "inStock": true,
      "createdAt": 1782844276511,
      "freeDelivery": true
    },
    {
      "id": "prod_mr0znrfb0ay9m8",
      "name": "1",
      "categoryId": "cat_musar",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان/أشكال بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [
        "/uploads/img_mr0znoym4sni83.jpg"
      ],
      "options": [],
      "musarType": "سوبر ترمة نقشة صغيرة",
      "variants": [
        {
          "label": "شكل 1",
          "image": "/uploads/img_mr0znoym4sni83.jpg"
        }
      ],
      "featured": false,
      "inStock": true,
      "createdAt": 1782844628375,
      "oldPrice": 50,
      "freeDelivery": true
    },
    {
      "id": "prod_mr14f204jyxsq5",
      "name": "٢",
      "categoryId": "cat_musar",
      "price": 45,
      "shortDescription": "مصار عماني فاخر — متوفر بعدة ألوان/أشكال بنفس السعر",
      "description": "مصار عماني فاخر بخامة راقية ونقوش أنيقة. متوفر بعدة ألوان/أشكال بنفس السعر.",
      "images": [
        "/uploads/img_mr14f07ha5rths.jpg"
      ],
      "options": [],
      "musarType": "باشمينا",
      "variants": [
        {
          "label": "شكل 1",
          "image": "/uploads/img_mr14f07ha5rths.jpg"
        }
      ],
      "featured": false,
      "inStock": true,
      "createdAt": 1782852620260,
      "freeDelivery": true
    }
  ],
  "ads": [
    {
      "id": "ad_1",
      "title": "خصومات حصرية على الساعات",
      "subtitle": "وفّر حتى 20% على تشكيلة مختارة",
      "image": "https://images.unsplash.com/photo-1495856458515-0637185db551?auto=format&fit=crop&w=1200&q=80",
      "badge": "عرض خاص",
      "link": "/products?category=watches",
      "active": true,
      "createdAt": 1719000020000
    },
    {
      "id": "ad_2",
      "title": "تشكيلة الكمة العمانية",
      "subtitle": "أصالة وحرفية في كل قطعة",
      "image": "/products/kuma-05.png",
      "badge": "وصل حديثًا",
      "link": "/products?category=kuma",
      "active": true,
      "createdAt": 1719000021000
    }
  ],
  "orders": [],
  "musarTypes": [
    {
      "name": "باشمينا",
      "price": 45
    },
    {
      "name": "نص ترمة",
      "price": 45
    },
    {
      "name": "سوبر ترمة نقشة صغيرة",
      "price": 45,
      "oldPrice": 50
    },
    {
      "name": "سوبر ترمة نقشة متوسطة",
      "price": 45
    },
    {
      "name": "سوبر ترمة نقشة كبيرة",
      "price": 45
    },
    {
      "name": "قلم كاري سوبر ترمة",
      "price": 45
    }
  ]
};
