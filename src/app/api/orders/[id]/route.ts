import { NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { ensureAdmin } from "@/lib/guard";
import { OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const VALID: OrderStatus[] = ["new", "processing", "completed", "cancelled"];

export async function PATCH(
  req: Request,
  { params }: { params: { id: string } }
) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const body = await req.json();
  const status = body.status as OrderStatus;
  if (!VALID.includes(status)) {
    return NextResponse.json({ error: "حالة غير صحيحة" }, { status: 400 });
  }

  const db = await readDb();
  const idx = db.orders.findIndex((o) => o.id === params.id);
  if (idx === -1)
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });

  db.orders[idx].status = status;
  await writeDb(db);
  return NextResponse.json(db.orders[idx]);
}

export async function DELETE(
  _req: Request,
  { params }: { params: { id: string } }
) {
  const denied = ensureAdmin();
  if (denied) return denied;

  const db = await readDb();
  db.orders = db.orders.filter((o) => o.id !== params.id);
  await writeDb(db);
  return NextResponse.json({ ok: true });
}
