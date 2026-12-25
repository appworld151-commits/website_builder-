import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "App World Sorix — AI Assistant",
  description: "Ask, learn, write, translate, and code with App World Sorix AI.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
