"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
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
    <div className="max-w-[80rem] mx-auto px-6 pt-[120px] pb-20 text-center">
      <div className="terminal-box bg-background border border-border rounded-[var(--radius)] px-8 py-6 font-mono text-[13px] leading-[22px] text-left min-w-[320px] max-w-[560px] mx-auto mb-8">
        <div className="text-muted-foreground">
          $ systemctl status guilhermedaros
        </div>
        <div className="text-primary">
          ● guilhermedaros.service - guilhermedaros.com.br
        </div>
        <div className="text-muted-foreground">   Loaded: loaded</div>
        <div className="text-destructive">
          Active: failed (Result: server-error)
        </div>
        <div className="text-muted-foreground text-[11px] mt-2.5">
          An unexpected system error occurred while processing this request.
          {error.digest && (
            <>
              <br />
              Digest: {error.digest}
            </>
          )}
        </div>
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
          Retry system
        </button>
        <Link
          href="/"
          className="font-mono text-[12px] font-normal leading-[18px] tracking-[1.92px] uppercase no-underline inline-flex items-center justify-center px-7 py-3 rounded-[var(--radius)] cursor-pointer transition-all duration-200 bg-transparent text-foreground border border-border hover:border-primary hover:text-primary hover:bg-panel"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
