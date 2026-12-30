import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nhật ký bé Mây",
  description: "Ghi nhanh hoạt động hằng ngày của bé Mây và lưu trực tiếp vào Google Sheets.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Bé Mây",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: "#e0f2fe",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased selection:bg-sky-200">{children}</body>
    </html>
  );
}
