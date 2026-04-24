import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SWYFT Payment Intent",
  description: "Next.js frontend for creating Stripe setup intents from the SWYFT API.",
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
