import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySession } from "@/lib/session";

// Everything is organizer-only except the landing page + enquiry form, login, sign-up, the emailed account links, guest invitation links,
// the guest RSVP endpoint, planner logos shown on invitations, and the Razorpay webhook (checked by its signature).
const PUBLIC = [/^\/$/, /^\/api\/leads$/, /^\/login/, /^\/signup/, /^\/forgot-password/, /^\/reset-password/, /^\/verify-email/, /^\/i\//, /^\/api\/auth\//, /^\/api\/rsvp\//, /^\/api\/billing\/webhook$/, /^\/api\/branding\/logo\/[^/]+$/];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  if (PUBLIC.some((re) => re.test(pathname))) return NextResponse.next();

  const uid = await verifySession(req.cookies.get(SESSION_COOKIE)?.value);
  if (uid) return NextResponse.next();

  if (pathname.startsWith("/api/")) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.search = pathname === "/" ? "" : `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|ico)$).*)"] };
