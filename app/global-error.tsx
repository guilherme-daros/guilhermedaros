"use client";

import { useEffect } from "react";
import Link from "next/link";
import { JetBrains_Mono, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} dark`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-screen flex items-center justify-center bg-background text-foreground px-6 py-12">
        <div className="max-w-[560px] w-full text-center">
          <div className="terminal-box bg-surface border border-border rounded-[var(--radius)] px-8 py-6 font-mono text-[13px] leading-[22px] text-left mb-8">
            <div className="text-muted-foreground">
              $ kernel-panic --level critical
            </div>
            <div className="text-primary">FATAL EXCEPTION DETECTED</div>
            <div className="text-muted-foreground">
              The core application layout encountered an unrecoverable error.
            </div>
            {error.digest && (
              <div className="text-destructive text-[11px] mt-2.5">
                Digest: {error.digest}
              </div>
            )}
            <div>
              <br />
              <span className="text-muted-foreground">$</span>{" "}
              <span className="cursor-blink"></span>
            </div>
          </div>
          <div className="flex gap-4 justify-center">
            <button
              type="button"
              className="font-mono text-[12px] font-normal leading-[18px] tracking-[1.92px] uppercase no-underline inline-flex items-center justify-center px-7 py-3 rounded-[var(--radius)] cursor-pointer transition-all duration-200 bg-primary text-white border border-primary hover:bg-[#e05e00] hover:border-[#e05e00]"
              onClick={() => reset()}
            >
              Reboot system
            </button>
            <Link
              href="/"
              className="font-mono text-[12px] font-normal leading-[18px] tracking-[1.92px] uppercase no-underline inline-flex items-center justify-center px-7 py-3 rounded-[var(--radius)] cursor-pointer transition-all duration-200 bg-transparent text-foreground border border-border hover:border-primary hover:text-primary hover:bg-panel"
            >
              Exit to BIOS
            </Link>
          </div>
        </div>
      </body>
    </html>
  );
}
