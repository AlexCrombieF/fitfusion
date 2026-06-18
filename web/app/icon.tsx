import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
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
          borderRadius: "24%",
        }}
      >
        {/* Glow */}
        <div
          style={{
            position: "absolute",
            width: 300,
            height: 300,
            borderRadius: "50%",
            background: "radial-gradient(circle, rgba(139,92,246,0.35) 0%, transparent 70%)",
          }}
        />
        {/* FF monogram */}
        <div
          style={{
            display: "flex",
            fontFamily: "Georgia, serif",
            fontSize: 220,
            fontWeight: 400,
            color: "#A78BFA",
            letterSpacing: -8,
            lineHeight: 1,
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
