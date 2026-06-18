import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#07060F",
        }}
      >
        <div
          style={{
            position: "absolute",
            width: 120,
            height: 120,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139,92,246,0.4) 0%, transparent 70%)",
          }}
        />
        <div
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 90,
            fontWeight: 400,
            color: "#A78BFA",
            position: "relative",
          }}
        >
          F
        </div>
      </div>
    ),
    { ...size }
  );
}
