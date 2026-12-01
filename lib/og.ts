import { readFile } from "node:fs/promises";
import path from "node:path";

export const OG_SIZE = {
  width: 1200,
  height: 630,
} as const;

export const OG_CONTENT_TYPE = "image/png";

export const OG_PALETTE = {
  background: "#1e2127",
  frameBorder: "#191c22",
  divider: "rgba(255, 255, 255, 0.05)",
  foreground: "#d8dee9",
  heading: "#ffffff",
  muted: "#7b88a1",
  accent: "#ff6b00",
  dotRed: "#bf616a",
  dotYellow: "#ebcb8b",
  dotGreen: "#a3be8c",
} as const;

let cachedFontPromise: Promise<Buffer> | null = null;

export function getJetBrainsMonoFont(): Promise<Buffer> {
  if (!cachedFontPromise) {
    const fontPath = path.join(
      process.cwd(),
      "public/fonts/JetBrainsMono-Regular.ttf"
    );
    cachedFontPromise = readFile(fontPath);
  }
  return cachedFontPromise;
}
