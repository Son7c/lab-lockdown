import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "LAB LOCKDOWN",
  description:
    "Browser-playable 60fps 2D top-down arcade survival game for college coding contest proctoring.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
