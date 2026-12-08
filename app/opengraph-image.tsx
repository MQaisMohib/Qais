import { ImageResponse } from "next/og";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "#F8F4EB",
          color: "#25221F",
          border: "24px solid #752E40",
          fontFamily: "serif",
        }}
      >
        <div
          style={{
            fontSize: 96,
            fontWeight: 700,
            color: "#752E40",
            letterSpacing: "0.08em",
            marginBottom: 16,
          }}
        >
          QAIS
        </div>
        <div style={{ fontSize: 38, color: "#25221F" }}>
          Urdu Poetry &amp; Book Marketplace
        </div>
        <div style={{ fontSize: 22, color: "#776C63", marginTop: 16 }}>
          A Contemporary Urdu Diwan
        </div>
      </div>
    ),
    { ...size }
  );
}
