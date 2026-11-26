import { NextRequest, NextResponse } from "next/server";
import { decrypt } from "./src/lib/auth";

const ADMIN_PATHS = ["/admin"];
const LOGIN_PATH = "/loginadmin";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAdminPath = ADMIN_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  if (!isAdminPath) return NextResponse.next();

  const session = request.cookies.get("session")?.value;
  if (!session) {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    await decrypt(session);
    return NextResponse.next();
  } catch {
    const loginUrl = new URL(LOGIN_PATH, request.url);
    loginUrl.searchParams.set("from", pathname);
    const response = NextResponse.redirect(loginUrl);
    response.cookies.set("session", "", { expires: new Date(0), path: "/" });
    return response;
  }
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};

