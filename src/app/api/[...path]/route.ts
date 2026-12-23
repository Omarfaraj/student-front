import type { NextRequest } from "next/server";

export const dynamic = "force-dynamic";

function getBackendBaseUrl(): string {
  return (
    process.env.BACKEND_API_URL || "https://student-waaa-production.up.railway.app"
  ).replace(/\/$/, "");
}

async function proxy(
  req: NextRequest,
  context: { params: Promise<{ path: string[] }> },
): Promise<Response> {
  const { path } = await context.params;
  const target = new URL(`${getBackendBaseUrl()}/api/${path.join("/")}`);
  target.search = req.nextUrl.search;

  const headers = new Headers();
  for (const name of ["content-type", "cookie", "authorization", "accept", "x-hub-signature-256"]) {
    const val = req.headers.get(name);
    if (val) headers.set(name, val);
  }

  headers.set("x-frontend-origin", req.nextUrl.origin);
  const hasBody = !["GET", "HEAD"].includes(req.method);
  const body = hasBody ? await req.arrayBuffer() : undefined;

  const upstream = await fetch(target.toString(), {
    method: req.method,
    headers,
    body,
    redirect: "manual",
    cache: "no-store",
  });

  const resHeaders = new Headers();
  for (const name of ["content-type", "content-disposition", "cache-control", "x-content-type-options"]) {
    const val = upstream.headers.get(name);
    if (val) resHeaders.set(name, val);
  }

  // Forward all Set-Cookie headers cleanly (supports multiple cookies)
  const setCookies =
    typeof upstream.headers.getSetCookie === "function"
      ? upstream.headers.getSetCookie()
      : upstream.headers.get("set-cookie")
        ? [upstream.headers.get("set-cookie")!]
        : [];

  for (const cookie of setCookies) {
    // Allow local http://localhost dev testing while keeping Secure on HTTPS production
    const adjusted =
      process.env.NODE_ENV !== "production" || req.nextUrl.protocol === "http:"
        ? cookie.replace(/;\s*Secure/gi, "")
        : cookie;
    resHeaders.append("set-cookie", adjusted);
  }

  return new Response(upstream.body, {
    status: upstream.status,
    headers: resHeaders,
  });
}

export const GET = proxy;
export const POST = proxy;
export const PUT = proxy;
export const PATCH = proxy;
export const DELETE = proxy;
