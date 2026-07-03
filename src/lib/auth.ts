import { cookies } from "next/headers";

export const AUTH_COOKIE = "naslah_admin";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "naslah2026";
}

export function getAdminToken(): string {
  // Simple derived token so the raw password isn't stored in the cookie.
  return Buffer.from("naslah::" + getAdminPassword()).toString("base64");
}

export function isAuthenticated(): boolean {
  const token = cookies().get(AUTH_COOKIE)?.value;
  return token === getAdminToken();
}
