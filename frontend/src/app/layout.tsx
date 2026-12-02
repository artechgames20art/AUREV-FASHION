import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartProvider } from "@/lib/cart";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Toast from "@/components/Toast";
import AdminAccess from "@/components/AdminAccess";

export const metadata: Metadata = {
  title: {
    default: "AUREV Fashion — Only For Millionaires",
    template: "%s · AUREV Fashion",
  },
  description:
    "AUREV Fashion — premium jackets, hoodies, tees and winter layers. Only for millionaires. Style that speaks before you do. Apply for purchase, cash on delivery & advance payment.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font -- this root layout is shared by every page in the app router */}
        <link
          href="https://fonts.googleapis.com/css2?family=Montserrat:ital,wght@0,500;0,600;0,700;0,800;0,900;1,700;1,800;1,900&family=Inter:wght@300;400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <CartProvider>
          <div className="bokeh" aria-hidden="true" />
          <Navbar />
          <main className="relative z-10">{children}</main>
          <Footer />
          <Toast />
          <AdminAccess />
        </CartProvider>
      </body>
    </html>
  );
}
