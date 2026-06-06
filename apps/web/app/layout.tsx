import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import "@repo/ui/globals.css";
import AppToaster from "@repo/ui/components/AppToaster";
import { ThemeProvider } from "@/components/ThemeProvider";
const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata: Metadata = {
  title: "Hiraishin",
  description:
    "Hiraishin is a webhook delivery service built for developers who value reliability, speed, and ease of use. With Hiraishin, you can send webhooks to your users with confidence, knowing that they will be delivered quickly and reliably.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable}`}>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          {children}
        </ThemeProvider>
        <AppToaster />
      </body>
    </html>
  );
}
