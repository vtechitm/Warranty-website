import { NextResponse, type NextRequest } from "next/server";
import { RETURN_PATH_HEADER } from "@/lib/return-path";

/**
 * Passes the requested lab or clinic page to the server, so whoever has to sign in first comes back to that page
 * (the card it just scanned) instead of the portal home. Layouts cannot read the URL themselves.
 */
export function middleware(req: NextRequest) {
  const headers = new Headers(req.headers);
  headers.set(RETURN_PATH_HEADER, req.nextUrl.pathname + req.nextUrl.search);
  return NextResponse.next({ request: { headers } });
}

export const config = { matcher: ["/lab/:path*", "/nha-khoa/cua-toi/:path*"] };
