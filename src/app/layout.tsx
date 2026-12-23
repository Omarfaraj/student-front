import type { ReactNode } from "react";
import "./globals.css";

export const metadata = {
  title: "SchoolFlow — Multi-School WhatsApp-First Administration SaaS",
  description:
    "Minimal, practical multi-school pupil registration, AI document verification, fees, attendance, and per-active-pupil billing over WhatsApp.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
