import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "App World Sorix — Website Builder",
  description: "Create your digital future with App World Sorix.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
