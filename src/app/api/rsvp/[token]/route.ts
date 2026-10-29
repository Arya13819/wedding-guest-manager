import { NextResponse } from "next/server";
import { parseBody, serverError } from "@/lib/api";
import { RsvpError, submitRsvp } from "@/lib/rsvp";
import { rsvpInput } from "@/lib/validators";

/** Public: the unguessable per-guest token authorises viewing/updating that guest's own response. */
export async function POST(req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const parsed = await parseBody(req, rsvpInput);
  if ("error" in parsed) return parsed.error;
  try {
    const guest = await submitRsvp(token, parsed.data, "guest");
    return NextResponse.json({ ok: true, status: guest.rsvpStatus, attendees: guest.attendees });
  } catch (e) {
    if (e instanceof RsvpError) return NextResponse.json({ error: e.message }, { status: 422 });
    return serverError(e);
  }
}
