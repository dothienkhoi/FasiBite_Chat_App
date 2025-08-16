// middleware.ts
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { jwtVerify } from "jose";

const getJwtSecretKey = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not set in environment variables");
  }
  return new TextEncoder().encode(secret);
};

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Handle invite links at root level (e.g., /invite/abc123)
  if (pathname.startsWith('/invite/')) {
    const inviteCode = pathname.replace('/invite/', '');
    if (inviteCode) {
      // Redirect to the dashboard invite page
      return NextResponse.redirect(
        new URL(`/dashboard/invite/${inviteCode}`, request.url)
      );
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Match all paths except for the ones starting with:
    // - api (API routes)
    // - _next/static (static files)
    // - _next/image (image optimization files)
    // - favicon.ico (favicon file)
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
};
