import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/inbox",
  "/admissions",
  "/pupils",
  "/attendance",
  "/fees",
  "/broadcasts",
  "/reports",
  "/settings",
  "/schools",
  "/billing",
];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
  );
  if (!isProtected) return NextResponse.next();

  const sessionCookie = req.cookies.get("schoolflow_session")?.value;
  if (!sessionCookie) {
    const loginUrl = new URL("/login", req.url);
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/inbox/:path*",
    "/admissions/:path*",
    "/pupils/:path*",
    "/attendance/:path*",
    "/fees/:path*",
    "/broadcasts/:path*",
    "/reports/:path*",
    "/settings/:path*",
    "/schools/:path*",
    "/billing/:path*",
  ],
};
