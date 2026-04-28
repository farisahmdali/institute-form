import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Course Registration",
  description: "Register and pay the course registration fee securely with PayU.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
