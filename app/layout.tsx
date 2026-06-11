import type { Metadata } from "next";
import "./globals.css";
import AppGate from "@/components/AppGate";

export const metadata: Metadata = {
  title: "DocMachine — Osllo Work",
  description: "Gerador automatizado de certificados e declarações",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className="h-full">
      <body className="min-h-full flex flex-col antialiased">
        <AppGate>{children}</AppGate>
      </body>
    </html>
  );
}
