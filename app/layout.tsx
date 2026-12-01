import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SpeedInsights } from "@vercel/speed-insights/next";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.guilhermedaros.com.br"
  ),
  title: {
    default: "guilhermedaros.com.br",
    template: "%s",
  },
  applicationName: "guilhermedaros.com.br",
  description:
    "Engineering products, software architecture, and technical systems.",
  openGraph: {
    title: "guilhermedaros.com.br",
    description:
      "Engineering products, software architecture, and technical systems.",
    siteName: "guilhermedaros.com.br",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "guilhermedaros.com.br",
    description:
      "Engineering products, software architecture, and technical systems.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <body>
        <script src="/theme-init.js" async />
        {children}
        <SpeedInsights />
      </body>
    </html>
  );
}
