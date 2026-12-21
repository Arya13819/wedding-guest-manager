import { NextResponse } from "next/server";
import { sendVerificationEmail } from "@/lib/account-mail";
import { getCurrentUser } from "@/lib/auth";
import { tokenRateLimited } from "@/lib/tokens";

/** Sends the signed-in user a fresh verification link. */
export async function POST() {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });
  if (user.impersonator) return NextResponse.json({ error: "Not available while viewing as a client." }, { status: 403 });
  if (user.emailVerifiedAt) return NextResponse.json({ ok: true, already: true });
  if (await tokenRateLimited(user.id, "VERIFY_EMAIL")) {
    return NextResponse.json({ error: "We’ve sent a few links already. Please check your inbox and spam folder, or try again in an hour." }, { status: 429 });
  }
  const sent = await sendVerificationEmail(user);
  if (!sent.ok) return NextResponse.json({ error: "We couldn’t send the email right now. Please try again later." }, { status: 502 });
  return NextResponse.json({ ok: true });
}
