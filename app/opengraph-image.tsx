import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/config/site";
import { getJetBrainsMonoFont, OG_PALETTE } from "@/lib/og";

export const alt = "guilhermedaros.com.br";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image() {
  const fontData = await getJetBrainsMonoFont();

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: OG_PALETTE.background,
          fontFamily: "JetBrains Mono",
          display: "flex",
          flexDirection: "column",
          padding: "50px",
          color: OG_PALETTE.foreground,
          border: `12px solid ${OG_PALETTE.frameBorder}`,
          position: "relative",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            width: "100%",
            height: "40px",
            borderBottom: `1px solid ${OG_PALETTE.divider}`,
            marginBottom: "50px",
          }}
        >
          <div style={{ display: "flex", gap: "8px", marginRight: "20px" }}>
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: OG_PALETTE.dotRed,
              }}
            />
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: OG_PALETTE.dotYellow,
              }}
            />
            <div
              style={{
                width: "12px",
                height: "12px",
                borderRadius: "50%",
                backgroundColor: OG_PALETTE.dotGreen,
              }}
            />
          </div>
          <div style={{ fontSize: "16px", color: OG_PALETTE.muted }}>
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
              color: OG_PALETTE.muted,
              marginBottom: "20px",
            }}
          >
            <span style={{ color: OG_PALETTE.accent, marginRight: "12px" }}>
              $
            </span>
            <span>npm run dev</span>
          </div>

          <div
            style={{
              fontSize: "52px",
              fontWeight: 500,
              color: OG_PALETTE.heading,
              display: "flex",
              alignItems: "center",
              marginBottom: "16px",
            }}
          >
            <span>guilhermedaros</span>
            <span style={{ color: OG_PALETTE.accent }}>.</span>
            <span>com</span>
            <span style={{ color: OG_PALETTE.accent }}>.</span>
            <span>br</span>
            <div
              style={{
                width: "20px",
                height: "48px",
                backgroundColor: OG_PALETTE.accent,
                marginLeft: "16px",
              }}
            />
          </div>

          <div style={{ fontSize: "24px", color: OG_PALETTE.muted }}>
            {SITE_CONFIG.description}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            width: "100%",
            fontSize: "16px",
            color: OG_PALETTE.muted,
            borderTop: `1px solid ${OG_PALETTE.divider}`,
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
