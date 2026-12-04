import { NextResponse, type NextRequest } from "next/server";

/**
 * Checks if a JWT access token has not yet expired.
 */
function isTokenValid(token?: string): boolean {
  if (!token) return false;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return false;
    const payload = JSON.parse(atob(parts[1].replace(/-/g, "+").replace(/_/g, "/")));
    if (payload.exp && typeof payload.exp === "number") {
      const now = Math.floor(Date.now() / 1000);
      return payload.exp > now;
    }
    return true;
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const accessToken = request.cookies.get("supabase_access_token")?.value;
  const hasSessionCookie = request.cookies.get("supabase_has_session")?.value === "true";
  const hasSupabaseSsrCookie = request.cookies
    .getAll()
    .some((c) => c.name.startsWith("sb-") && c.name.includes("-auth-token") && Boolean(c.value));

  const hasValidAccessToken = accessToken ? isTokenValid(accessToken) : false;
  const isAuthenticated = Boolean(
    hasValidAccessToken || hasSessionCookie || hasSupabaseSsrCookie
  );

  const isDashboardRoute = pathname === "/dashboard" || pathname.startsWith("/dashboard/");
  const isAuthRoute =
    pathname === "/sign-in" ||
    pathname === "/sign-up" ||
    pathname === "/login" ||
    pathname === "/register" ||
    pathname === "/forgot-password" ||
    pathname === "/reset-password";

  if (pathname === "/login") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    const redirectUrl = new URL("/sign-in", request.url);
    if (search) redirectUrl.search = search;
    return NextResponse.redirect(redirectUrl);
  }

  if (pathname === "/register") {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    const redirectUrl = new URL("/sign-up", request.url);
    if (search) redirectUrl.search = search;
    return NextResponse.redirect(redirectUrl);
  }

  if (isDashboardRoute) {
    if (!isAuthenticated) {
      const signInUrl = new URL("/sign-in", request.url);
      signInUrl.searchParams.set("redirect", pathname + search);
      return NextResponse.redirect(signInUrl);
    }
    return NextResponse.next();
  }

  if (isAuthRoute) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }
    return NextResponse.next();
  }

  return NextResponse.next();
}

export const middleware = proxy;

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/sign-in",
    "/sign-up",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
  ],
};
