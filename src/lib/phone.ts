/** Normalises Indian mobile numbers to +91XXXXXXXXXX; returns null when invalid. Empty input -> "". */
export function normalizePhone(input: string): string | null {
  const raw = input.trim();
  if (!raw) return "";
  let digits = raw.replace(/[^\d+]/g, "");
  if (digits.startsWith("+")) {
    digits = digits.slice(1);
  } else if (digits.startsWith("00")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = `91${digits.slice(1)}`;
  } else if (digits.length === 10) {
    digits = `91${digits}`;
  }
  if (/^91[6-9]\d{9}$/.test(digits)) return `+${digits}`;
  // Other international numbers: accept 8-15 digits.
  if (/^\d{8,15}$/.test(digits) && !digits.startsWith("91")) return `+${digits}`;
  return null;
}

export function waLink(phone: string, text: string) {
  const digits = phone.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

/** Display format: +91 98765 43210. Non-Indian numbers are returned unchanged. */
export function formatPhone(phone: string) {
  const m = /^\+91(\d{5})(\d{5})$/.exec(phone);
  return m ? `+91 ${m[1]} ${m[2]}` : phone;
}
