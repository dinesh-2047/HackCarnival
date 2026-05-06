import type { Metadata } from "next";
import { Orbitron, Space_Mono, Fira_Code } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
});

const spaceMono = Space_Mono({
  variable: "--font-space-mono",
  weight: ["400", "700"],
  subsets: ["latin"],
});

const firaCode = Fira_Code({
  variable: "--font-fira-code",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Hack Carnival 2026",
  description: "36 Hours of Non-Stop Innovation & Madness",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${orbitron.variable} ${spaceMono.variable} ${firaCode.variable} h-full antialiased bg-[#050510] text-[#e0e0ff] font-space`}
    >
      <body className="min-h-full flex flex-col bg-[#050510] text-[#e0e0ff]">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
