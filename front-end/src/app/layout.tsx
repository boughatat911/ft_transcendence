import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


// export default function RootLayout({ children }: LayoutProps<"/">) {
//   return (
//     <html
//       lang="en"
//       className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
//     >
//       <body>{children}</body>
//     </html>
//   );
// }


import { Inter } from "next/font/google";
import "./globals.css";
// import SideBare from "@/components/SideBare";
import TopBare from "@/components/TopBare";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });

export const metadata: Metadata = {
  title: "SellerFlow",
  description: "Business dashboard",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans">
        <div className="flex min-h-screen">
          {/* <SideBare sbaghdad /> */}
          <div className="flex min-w-0 flex-1 flex-col">
            <TopBare />{/*just front without actions*/}
            <main className="flex-1 px-[22px] pb-10 pt-6">{children}</main>
          </div>
        </div>
      </body>
    </html>
  );
}