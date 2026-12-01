import { ImageResponse } from "next/og";

export const size = {
  width: 180,
  height: 180,
};

export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          backgroundColor: "#1e2127",
          borderRadius: "36px",
          border: "6px solid #363d4a",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <svg
          width="124"
          height="124"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M15 19L29 32L15 45"
            stroke="#ff6b00"
            strokeWidth="7"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <line
            x1="34"
            y1="45"
            x2="50"
            y2="45"
            stroke="#ffffff"
            strokeWidth="7"
            strokeLinecap="round"
          />
        </svg>
      </div>
    ),
    { ...size }
  );
}
