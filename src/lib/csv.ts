/** Minimal RFC-4180 CSV parser/serializer (quoted fields, escaped quotes, CRLF). */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (inQuotes) {
      if (ch === '"' && src[i + 1] === '"') { field += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else field += ch;
    } else if (ch === '"') inQuotes = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      row.push(field); field = "";
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
    } else field += ch;
  }
  row.push(field);
  if (row.some((c) => c.trim() !== "")) rows.push(row);
  return rows;
}

export function toCsv(rows: (string | number | null | undefined)[][]): string {
  return rows
    .map((r) =>
      r
        .map((v) => {
          let s = v == null ? "" : String(v);
          // Neutralise spreadsheet formula injection.
          if (/^[=+\-@\t\r]/.test(s) && !/^\+?\d[\d\s-]*$/.test(s)) s = `'${s}`;
          return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
        })
        .join(","),
    )
    .join("\r\n");
}

const CATEGORY_ALIASES: Record<string, "FAMILY" | "FRIENDS" | "COLLEAGUES" | "OTHER"> = {
  family: "FAMILY", relatives: "FAMILY", relative: "FAMILY",
  friends: "FRIENDS", friend: "FRIENDS",
  colleagues: "COLLEAGUES", colleague: "COLLEAGUES", work: "COLLEAGUES", office: "COLLEAGUES",
  other: "OTHER", others: "OTHER",
};

export function mapCategory(v: string) {
  return CATEGORY_ALIASES[v.trim().toLowerCase()] ?? "OTHER";
}

export const IMPORT_TEMPLATE = "name,family,category,phone,email,seats,plus_one\nRavi Sharma,Sharma Family,Family,98765 43210,ravi@example.com,4,no\n";
