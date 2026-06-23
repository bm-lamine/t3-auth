import { auth } from "~/server/auth";
export { auth as proxy };

export const config = {
  matcher: [
    // Exclude API routes, static files, image optimizations, and .png files
    "/((?!api|_next/static|_next/image|.*\\.png$).*)",
    "/dashboard/:path*",
  ],
};
