/**
 * Sends email through whichever provider is configured:
 * - RESEND_API_KEY set → Resend (https://resend.com), sent from MAIL_FROM.
 * - nothing set → not sent. In development the whole email (with its links) is printed to the
 *   server log so every flow can be tried; in production only a warning is logged.
 * Never throws: a failed email must not break sign-up or a payment.
 * To add another provider (e.g. SMTP), add a branch in `sendMail`.
 */
export type Mail = { to: string; subject: string; text: string; html: string };
export type MailResult = { ok: true; provider: "resend" | "log" } | { ok: false; error: string };

export const mailProvider = () => (process.env.RESEND_API_KEY?.trim() ? "resend" : "log") as "resend" | "log";

export async function sendMail(mail: Mail): Promise<MailResult> {
  try {
    if (mailProvider() === "resend") {
      const from = process.env.MAIL_FROM?.trim();
      if (!from) throw new Error("MAIL_FROM is not set");
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY!.trim()}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, text: mail.text, html: mail.html }),
        cache: "no-store",
      });
      if (!res.ok) throw new Error(`Resend HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
      return { ok: true, provider: "resend" };
    }
    if (process.env.NODE_ENV === "production") {
      console.warn(`[mail] No email provider configured; NOT sent: "${mail.subject}" to ${mail.to}`);
    } else {
      console.log(`\n[mail] (not sent: no provider) To: ${mail.to}\n[mail] Subject: ${mail.subject}\n${mail.text}\n[mail] ── end ──\n`);
    }
    return { ok: true, provider: "log" };
  } catch (e) {
    console.error("[mail] sending failed", e);
    return { ok: false, error: e instanceof Error ? e.message : String(e) };
  }
}
