import type { Metadata } from "next";
import { Ubuntu } from "next/font/google";
import "./globals.css";
import Footer from "@/components/shared/Footer";
import { ThemeProvider } from "@/components/theme-provider";
import GetCategoriesPages from "@/components/ui/category/getCategoriesPage";
import ToastProvider from "@/provider/toast-provider";
import { CartProvider } from "@/contexts/CartContext";

const font = Ubuntu({
  subsets: ["latin"],
  variable: "--font-ubuntu",
  display: "swap",
  weight: "300",
});

export const metadata: Metadata = {
  title: "Mo'men Store",
  description: "Shopping Fun",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${font.variable}  antialiased`}
        suppressHydrationWarning
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <ToastProvider />
          <CartProvider>
            <GetCategoriesPages />
            {children}
          </CartProvider>
        </ThemeProvider>

        <Footer />
      </body>
    </html>
  );
}
