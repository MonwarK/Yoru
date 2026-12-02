import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata, Viewport } from "next";
import { DM_Sans } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { SignInDialogProvider } from "@/features/authentication/sign-in/sign-in-dialog";
import { WatchlistProvider } from "@/features/library/watchlist/use-watchlist";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Yoru · Not just anime. A whole other world.",
    template: "%s · Yoru",
  },
  description:
    "Epic adventures. Unforgettable characters. Stories that stay with you. Discover your next favorite anime on Yoru.",
};

export const viewport: Viewport = {
  themeColor: "#0d0e12",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${dmSans.variable} antialiased`}>
      <body className="min-h-screen overflow-x-hidden bg-canvas font-sans text-white">
        <ClerkProvider>
          <SignInDialogProvider>
            <WatchlistProvider>
              <SiteHeader />
              {children}
              <SiteFooter />
            </WatchlistProvider>
          </SignInDialogProvider>
        </ClerkProvider>
      </body>
    </html>
  );
}
