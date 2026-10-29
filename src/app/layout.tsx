import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { ToastProvider } from "@/components/toast";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-serif", display: "swap" });

export const metadata: Metadata = {
  title: { default: "Wedding Guest Manager", template: "%s · Wedding Guest Manager" },
  description: "Invitations, RSVPs, food preferences and reminders for Indian weddings — in one elegant place.",
};
export const viewport: Viewport = { themeColor: "#FBF8F2", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sans.variable} ${serif.variable}`} suppressHydrationWarning>
      {/* Browser extensions (Grammarly, QuillBot…) inject attributes into <html>/<body> before React loads. */}
      <body suppressHydrationWarning>
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
