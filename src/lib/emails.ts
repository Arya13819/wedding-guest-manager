import type { Mail } from "./mail";
import { formatInr } from "./plans";

/** Base URL for links in emails (emails have no browser origin to borrow). */
export const appUrl = () => (process.env.APP_URL?.trim() || "http://localhost:3000").replace(/\/+$/, "");

const BRAND = "Wedding Guest Manager";
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Plain, readable layout that works in every mail client. */
function layout(to: string, subject: string, paras: string[], button?: { label: string; url: string }, after: string[] = []): Mail {
  const text = [...paras, ...(button ? [`${button.label}: ${button.url}`] : []), ...after, "", `— ${BRAND}`].join("\n\n");
  const p = (t: string) => `<p style="margin:0 0 16px;line-height:1.55;white-space:pre-line">${esc(t)}</p>`;
  const html = `<!doctype html><html><body style="margin:0;background:#FAF7F0;font-family:Arial,Helvetica,sans-serif;color:#1C1A17">
<div style="max-width:520px;margin:0 auto;padding:32px 20px">
<p style="margin:0 0 24px;font-family:Georgia,serif;font-size:20px;color:#8A6F35">${BRAND}</p>
<div style="background:#fff;border:1px solid #E8E1D2;border-radius:16px;padding:28px 24px">
${paras.map(p).join("\n")}
${button ? `<p style="margin:24px 0"><a href="${esc(button.url)}" style="display:inline-block;background:#B39555;color:#fff;text-decoration:none;padding:12px 22px;border-radius:999px;font-weight:bold">${esc(button.label)}</a></p>
<p style="margin:0 0 16px;font-size:12px;color:#7A746A;word-break:break-all">If the button doesn’t work, open this link: ${esc(button.url)}</p>` : ""}
${after.map(p).join("\n")}
</div></div></body></html>`;
  return { to, subject, text, html };
}

export const verifyEmailMail = (to: string, name: string, url: string) =>
  layout(to, "Confirm your email", [`Hi ${name},`, "Please confirm this is your email address. Once confirmed you can upgrade your plan and receive receipts here."],
    { label: "Confirm my email", url }, ["The link works for 48 hours. If you didn’t create an account, ignore this email."]);

export const resetPasswordMail = (to: string, name: string, url: string) =>
  layout(to, "Reset your password", [`Hi ${name},`, "Someone (hopefully you) asked to reset the password for your account."],
    { label: "Choose a new password", url }, ["The link works for 1 hour and only once. If you didn’t ask for this, ignore this email; your password stays the same."]);

export const receiptMail = (to: string, name: string, r: { what: string; amount: number; paymentId: string; at: Date; invoice?: { id: string; number: string } | null }) =>
  layout(to, `Payment received: ${formatInr(r.amount)}`, [
    `Hi ${name},`,
    `Thank you! We’ve received your payment.`,
    `For: ${r.what}\nAmount: ${formatInr(r.amount)}\nPayment reference: ${r.paymentId}${r.invoice ? `\nInvoice: ${r.invoice.number}` : ""}\nDate: ${r.at.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" })}`,
  ], r.invoice ? { label: "View invoice", url: `${appUrl()}/invoice/${r.invoice.id}` } : { label: "View billing", url: `${appUrl()}/billing` },
  [r.invoice ? "You can print the invoice or save it as a PDF from that page." : "Your invoice will appear on the Billing page."]);

export const subscriptionTroubleMail = (to: string, name: string, halted: boolean) =>
  layout(to, halted ? "Your Agency plan has stopped" : "Your Agency payment didn’t go through", [
    `Hi ${name},`,
    halted
      ? "We couldn’t collect your monthly Agency payment after several tries, so the subscription has stopped. Your Agency weddings will become read-only soon (you can still view and export them)."
      : "This month’s Agency payment didn’t go through. Razorpay will try again automatically; please make sure your UPI account or card has enough balance.",
  ], { label: "Open billing", url: `${appUrl()}/billing` });
