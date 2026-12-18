import { appUrl, resetPasswordMail, verifyEmailMail } from "./emails";
import { sendMail } from "./mail";
import { issueToken } from "./tokens";

type U = { id: string; name: string; email: string };

export async function sendVerificationEmail(u: U) {
  const token = await issueToken(u.id, "VERIFY_EMAIL");
  return sendMail(verifyEmailMail(u.email, u.name, `${appUrl()}/verify-email?token=${token}`));
}

export async function sendResetEmail(u: U) {
  const token = await issueToken(u.id, "RESET_PASSWORD");
  return sendMail(resetPasswordMail(u.email, u.name, `${appUrl()}/reset-password?token=${token}`));
}
