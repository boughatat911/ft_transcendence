import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import TopBare from "@/components/TopBare";
import Sidebar from "@/components/Sidebar";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "SellerFlow",
  description: "Business dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans bg-slate-50 text-sm text-slate-900 antialiased">
        <div className="flex min-h-screen">
          <Sidebar />
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBare />
            <main className="flex-1 px-[22px] pb-10 pt-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}
