import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "سیستم پیگیری سفارش",
  description: "سیستم مدیریت و پیگیری سفارشات",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="fa" dir="rtl">
      <head>
      </head>
      <body className="bg-gray-50 text-gray-900 antialiased">{children}</body>
    </html>
  );
}
