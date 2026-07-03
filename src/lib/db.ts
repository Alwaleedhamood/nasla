import { promises as fs } from "fs";
import path from "path";
import { Database, MusarType } from "./types";
import { seedDatabase } from "./seed";
import { MUSAR_TYPES, MUSAR_CATEGORY_SLUG } from "./constants";
import { getSupabaseAdmin, APP_STATE_TABLE, APP_STATE_ID } from "./supabase";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

// البيانات الأولية عند أول تشغيل: من ملف data/db.json المحلي إن وُجد، وإلا من seed.ts
async function initialSeed(): Promise<Database> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf-8");
    return JSON.parse(raw) as Database;
  } catch {
    return seedDatabase as Database;
  }
}

// تطبيع البيانات (أنواع المصار + مزامنة أسعار منتجات المصار مع النوع) — في الذاكرة فقط
function normalize(db: Database): Database {
  const rawTypes = db.musarTypes as unknown;
  const isObjectArray =
    Array.isArray(rawTypes) &&
    rawTypes.length > 0 &&
    typeof rawTypes[0] === "object";
  if (!isObjectArray) {
    const musarCat = db.categories.find((c) => c.slug === MUSAR_CATEGORY_SLUG);
    const priceByType = new Map<string, { price: number; oldPrice?: number }>();
    if (musarCat) {
      for (const p of db.products) {
        if (
          p.categoryId === musarCat.id &&
          p.musarType &&
          !priceByType.has(p.musarType)
        ) {
          priceByType.set(p.musarType, { price: p.price, oldPrice: p.oldPrice });
        }
      }
    }
    const names = Array.isArray(rawTypes)
      ? (rawTypes as unknown[]).map((x) => String(x))
      : [...MUSAR_TYPES, ...Array.from(priceByType.keys())];
    const uniqueNames = Array.from(new Set(names));
    db.musarTypes = uniqueNames.map<MusarType>((name) => ({
      name,
      price: priceByType.get(name)?.price ?? 0,
      oldPrice: priceByType.get(name)?.oldPrice,
    }));
  }

  const typeMap = new Map((db.musarTypes || []).map((t) => [t.name, t]));
  db.products = db.products.map((p) => {
    if (p.musarType && typeMap.has(p.musarType)) {
      const t = typeMap.get(p.musarType)!;
      return { ...p, price: t.price, oldPrice: t.oldPrice };
    }
    return p;
  });

  return db;
}

async function fetchState(): Promise<Database | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from(APP_STATE_TABLE)
    .select("data")
    .eq("id", APP_STATE_ID)
    .maybeSingle();
  if (error) {
    throw new Error("تعذّر قراءة البيانات من Supabase: " + error.message);
  }
  return data ? (data.data as Database) : null;
}

async function writeRaw(db: Database): Promise<void> {
  const supabase = getSupabaseAdmin();
  const { error } = await supabase.from(APP_STATE_TABLE).upsert({
    id: APP_STATE_ID,
    data: db,
    updated_at: new Date().toISOString(),
  });
  if (error) {
    throw new Error("تعذّر حفظ البيانات في Supabase: " + error.message);
  }
}

export async function readDb(): Promise<Database> {
  let db = await fetchState();
  if (!db) {
    // أول تشغيل: نزرع البيانات الحالية في Supabase
    db = await initialSeed();
    await writeRaw(db);
  }
  return normalize(db);
}

export async function writeDb(db: Database): Promise<void> {
  await writeRaw(db);
}

export function genId(prefix = ""): string {
  return (
    prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
  );
}
