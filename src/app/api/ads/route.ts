import { NextResponse } from "next/server";
import { readDb, writeDb, genId } from "@/lib/db";
import { ensureAdmin } from "@/lib/guard";
import { Ad } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const onlyActive = searchParams.get("active") === "true";
  const db = await readDb();
  const ads = onlyActive ? db.ads.filter((a) => a.active) : db.ads;
  return NextResponse.json(ads);
}

export async function POST(req: Request) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json();
  const db = await readDb();
  const ad: Ad = {
    id: genId("ad_"),
    title: body.title,
    subtitle: body.subtitle || "",
    image: body.image || "",
    link: body.link || "",
    badge: body.badge || "",
    active: body.active !== false,
    createdAt: Date.now(),
  };
  db.ads.push(ad);
  await writeDb(db);
  return NextResponse.json(ad, { status: 201 });
}
