import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Roast My Portfolio — Get Your Stocks Roasted",
  description: "Enter your stock portfolio, get a brutally honest AI-powered roast. Technically accurate, genuinely funny.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable} h-full antialiased`}>
      <body style={{ background: "#09090b", color: "#e4e4e7", fontFamily: "var(--font-inter), sans-serif", minHeight: "100vh" }}>
        {children}
      </body>
    </html>
  );
}
