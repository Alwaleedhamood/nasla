import { NextResponse } from "next/server";
import { readDb, writeDb, genId } from "@/lib/db";
import { ensureAdmin } from "@/lib/guard";
import { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  return NextResponse.json(db.categories);
}

export async function POST(req: Request) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json();
  const db = await readDb();
  const slug =
    (body.slug || body.name || "")
      .toString()
      .trim()
      .replace(/\s+/g, "-")
      .toLowerCase() || genId();

  const category: Category = {
    id: genId("cat_"),
    name: body.name,
    slug,
    description: body.description || "",
    image: body.image || "",
    freeDelivery: !!body.freeDelivery,
    freeDeliveryHome: !!body.freeDeliveryHome,
    createdAt: Date.now(),
  };
  db.categories.push(category);
  await writeDb(db);
  return NextResponse.json(category, { status: 201 });
}
