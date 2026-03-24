import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans" });

export const metadata: Metadata = {
  title: "Unlisted | Premium Unlisted Company Intelligence",
  description: "Market intelligence and direct deals for unlisted equity. Verified data with ±1% accuracy.",
};

import { AuthProvider } from "@/hooks/useAuth";
import { SessionManager } from "@/components/SessionManager";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${dmSans.variable} font-sans antialiased bg-gray-50 text-gray-900`}
        suppressHydrationWarning
      >
        <AuthProvider>
          <SessionManager />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
