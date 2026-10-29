const tz = "Asia/Kolkata";

export const fmtDate = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: tz }).format(new Date(d));
export const fmtDateShort = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", timeZone: tz }).format(new Date(d));
export const fmtWeekday = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { weekday: "long", timeZone: tz }).format(new Date(d));
export const fmtTime = (d: Date | string) =>
  new Intl.DateTimeFormat("en-IN", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: tz }).format(new Date(d));
export const fmtDateTime = (d: Date | string) => `${fmtDateShort(d)}, ${fmtTime(d)}`;

/** Value for <input type="datetime-local"> in IST. */
export function toLocalInput(d: Date | string) {
  const p = new Intl.DateTimeFormat("sv-SE", {
    timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  }).format(new Date(d));
  return p.replace(" ", "T");
}
/** Parses a datetime-local value as IST (UTC+05:30). */
export function fromLocalInput(v: string) {
  return new Date(`${v}:00+05:30`);
}

export function timeAgo(d: Date | string) {
  const s = Math.max(1, Math.round((Date.now() - new Date(d).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.round(s / 60);
  if (m < 60) return `${m} min ago`;
  const h = Math.round(m / 60);
  if (h < 24) return `${h} hr ago`;
  const days = Math.round(h / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

export function daysUntil(d: Date | string) {
  return Math.ceil((new Date(d).getTime() - Date.now()) / 86_400_000);
}
