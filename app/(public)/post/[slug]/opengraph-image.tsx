import { ImageResponse } from "next/og";
import { getJetBrainsMonoFont, OG_PALETTE } from "@/lib/og";
import { postService } from "@/lib/services/postService";

export const alt = "guilhermedaros.com.br — Article";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await postService.getPostBySlug(slug);

  if (!post) {
    return new Response("Not Found", { status: 404 });
  }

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
            marginBottom: "40px",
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
            guest@guilhermedaros:~/posts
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
              fontSize: "24px",
              color: OG_PALETTE.muted,
              marginBottom: "20px",
            }}
          >
            <span style={{ color: OG_PALETTE.accent, marginRight: "12px" }}>
              $
            </span>
            <span>
              cat {post.tag || "tech"}/{post.slug}.md
            </span>
          </div>

          <div
            style={{
              fontSize: "60px",
              fontWeight: 500,
              color: OG_PALETTE.heading,
              display: "flex",
              flexWrap: "wrap",
              lineHeight: "1.2",
              marginBottom: "24px",
            }}
          >
            {post.title}
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              fontSize: "20px",
            }}
          >
            <span style={{ color: OG_PALETTE.accent, marginRight: "10px" }}>
              ▶
            </span>
            <span
              style={{
                color: OG_PALETTE.muted,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
                maxWidth: "1000px",
              }}
            >
              {post.excerpt || "Reading now..."}
            </span>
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
          <div>Read Time: {post.read_time ?? "?"} min</div>
          <div>Views: {post.reads ?? 0}</div>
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
