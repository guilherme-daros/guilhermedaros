import { NextResponse } from "next/server";
import { withAuth } from "next-auth/middleware";

const ADMIN_ONLY_PATTERNS = [
  /^\/admin\/users(?:\/|$)/,
  /^\/admin\/posts\/new(?:\/|$)/,
  /^\/admin\/posts\/[^/]+\/edit(?:\/|$)/,
];

export default withAuth(
  function proxy(req) {
    const { pathname } = req.nextUrl;
    const role = req.nextauth.token?.role;

    if (
      role !== "admin" &&
      ADMIN_ONLY_PATTERNS.some((pattern) => pattern.test(pathname))
    ) {
      return NextResponse.redirect(new URL("/admin", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ req, token }) => {
        if (req.nextUrl.pathname.startsWith("/admin")) {
          return token !== null;
        }
        return true;
      },
    },
  }
);

export const config = {
  matcher: ["/admin/:path*"],
};
