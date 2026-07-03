import { NextResponse } from "next/server";
import { isAuthenticated } from "./auth";

export function ensureAdmin(): NextResponse | null {
  if (!isAuthenticated()) {
    return NextResponse.json(
      { ok: false, error: "غير مصرح" },
      { status: 401 }
    );
  }
  return null;
}
