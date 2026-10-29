"use client";
import QRCode from "qrcode";
import { useEffect, useState } from "react";

export function QR({ value, size = 220, className }: { value: string; size?: number; className?: string }) {
  const [src, setSrc] = useState("");
  useEffect(() => {
    if (!value) return;
    let live = true;
    QRCode.toDataURL(value, { width: size * 2, margin: 1, color: { dark: "#141210", light: "#ffffff" }, errorCorrectionLevel: "M" }).then((u) => live && setSrc(u));
    return () => { live = false; };
  }, [value, size]);
  // eslint-disable-next-line @next/next/no-img-element
  return src ? <img src={src} alt="QR code for the invitation link" width={size} height={size} className={className} /> : <div style={{ width: size, height: size }} className="skeleton" />;
}
