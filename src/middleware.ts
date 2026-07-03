import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE = "naslah_admin";

function expectedToken(): string {
  const pwd = process.env.ADMIN_PASSWORD || "naslah2026";
  return Buffer.from("naslah::" + pwd).toString("base64");
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Protect all admin pages except the login page.
  if (pathname.startsWith("/admin") && pathname !== "/admin/login") {
    const token = req.cookies.get(AUTH_COOKIE)?.value;
    if (token !== expectedToken()) {
      const url = req.nextUrl.clone();
      url.pathname = "/admin/login";
      url.searchParams.set("from", pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};
