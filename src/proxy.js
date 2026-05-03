import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export default withAuth(
  function proxy(req) {
    const { pathname } = req.nextUrl;
    const { role } = req.nextauth.token || {};

    if (pathname.startsWith("/admin") && role !== "Admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (pathname.startsWith("/seller") && role !== "Seller" && role !== "Admin") {
      return NextResponse.redirect(new URL("/", req.url));
    }

    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: ({ token }) => !!token,
    },
    pages: {
      signIn: "/login",
    },
  }
);

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|login|register).*)"],
};
