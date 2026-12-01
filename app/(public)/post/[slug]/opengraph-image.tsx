import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { postService } from "@/lib/services/postService";

export const alt = "guilhermedaros.com.br — Article";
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
            marginBottom: "40px",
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
              color: "#7b88a1",
              marginBottom: "20px",
            }}
          >
            <span style={{ color: "#ff6b00", marginRight: "12px" }}>$</span>
            <span>
              cat {post.tag || "tech"}/{post.slug}.md
            </span>
          </div>

          <div
            style={{
              fontSize: "60px",
              fontWeight: 500,
              color: "#ffffff",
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
            <span style={{ color: "#ff6b00", marginRight: "10px" }}>▶</span>
            <span
              style={{
                color: "#7b88a1",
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
            color: "#7b88a1",
            borderTop: "1px solid rgba(255, 255, 255, 0.05)",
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
