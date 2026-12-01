import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const alt = "guilhermedaros.com.br";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

let cachedFontPromise: Promise<Buffer> | null = null;

function getJetBrainsMonoFont(): Promise<Buffer> {
  if (!cachedFontPromise) {
    const fontPath = path.join(
      process.cwd(),
      "public/fonts/JetBrainsMono-Regular.ttf"
    );
    cachedFontPromise = readFile(fontPath);
  }
  return cachedFontPromise;
}

export default async function Image() {
  const fontData = await getJetBrainsMonoFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#1e2127",
          fontFamily: "JetBrains Mono",
          display: "flex",
          flexDirection: "column",
          padding: "50px",
          color: "#d8dee9",
          border: "12px solid #191c22",
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            height: "40px",
            borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
            marginBottom: "50px",
          }}
        >
          <div style={{ display: "flex", gap: "8px", marginRight: "20px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: "#bf616a",
              }}
            />
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: "#ebcb8b",
              }}
            />
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: "#a3be8c",
              }}
            />
          </div>
          <div style={{ fontSize: "16px", color: "#7b88a1" }}>
            guest@guilhermedaros:~
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            justifyContent: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "28px",
              color: "#7b88a1",
              marginBottom: "20px",
            }}
          >
            <span style={{ color: "#ff6b00", marginRight: "12px" }}>$</span>
            <span>npm run dev</span>
          </div>

          <div
            style={{
              fontSize: "52px",
              fontWeight: 500,
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <span>guilhermedaros</span>
            <span style={{ color: "#ff6b00" }}>.</span>
            <span>com</span>
            <span style={{ color: "#ff6b00" }}>.</span>
            <span>br</span>
            <div
              style={{
                width: "20px",
                height: "48px",
                backgroundColor: "#ff6b00",
                marginLeft: "16px",
              }}
            />
          </div>

          <div style={{ fontSize: "24px", color: "#7b88a1" }}>
            Engineering products, software architecture, and technical systems.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
            fontSize: "16px",
            color: "#7b88a1",
            borderTop: "1px solid rgba(255, 255, 255, 0.05)",
            paddingTop: "24px",
          }}
        >
          <div>Status: Online</div>
          <div>Version: 1.0.0</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        {
          name: "JetBrains Mono",
          data: fontData,
          style: "normal",
        },
      ],
    }
  );
}
