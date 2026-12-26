import { ImageResponse } from "next/og";

export const alt = "Ali Abdullah: I build AI agents, then I break them.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "#F5E000",
          color: "#111111",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", fontSize: 96 }}>
          <span>I build AI agents,</span>
          <span>then I break them.</span>
        </div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 36,
          }}
        >
          <span>Ali Abdullah</span>
          <span>aliabdullah.app</span>
        </div>
      </div>
    ),
    size,
  );
}
