import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap"
});

export const metadata: Metadata = {
  title: "Whop Tasks",
  description: "A Whop-style marketplace for paid tasks, bounties, and AI review queues."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="min-h-screen bg-midnight font-sans text-snow antialiased">
        {children}
      </body>
    </html>
  );
}
