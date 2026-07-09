import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";

const geist = Geist({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Operação Meteórico",
  description: "Sistema de gestão da operação diária",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pt-BR">
      <body className={`${geist.className} bg-ink text-zinc-100 antialiased`}>
        {children}
      </body>
    </html>
  );
}
