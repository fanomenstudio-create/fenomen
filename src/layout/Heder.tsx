// app/layout.tsx
import type { ReactNode } from "react";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import Header from "@/templates/Header";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin", "cyrillic"],
  variable: "--font-manrope",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  variable: "--font-cormorant",
});

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="uk"
      className={`scroll-pt-16 ${manrope.variable} ${cormorant.variable}`}
    >
      <body>
        <Header />
        <main className="pt-16">{children}</main>
      </body>
    </html>
  );
}
