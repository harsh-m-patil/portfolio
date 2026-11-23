import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Harshwardhan Patil, software engineer at Swiggy";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const mark = await readFile(join(process.cwd(), "public/profile.jpg"));
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        width: "100%",
        height: "100%",
        background: "#09090b",
        color: "#eeeef1",
        fontFamily: "sans-serif",
      }}
    >
      <div
        style={{
          display: "flex",
          flex: 1,
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "62px",
        }}
      >
        <span style={{ color: "#a1a1aa", fontSize: 25 }}>harshmpatil.xyz</span>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            fontSize: 84,
            letterSpacing: -5,
            lineHeight: 1,
          }}
        >
          <span>Harshwardhan</span>
          <span>Patil.</span>
        </div>
        <span style={{ fontSize: 27, color: "#b0b0ba" }}>
          Software engineer at Swiggy
        </span>
      </div>
      <div
        style={{
          display: "flex",
          width: 425,
          alignItems: "center",
          justifyContent: "center",
          background: "#18181b",
        }}
      >
        {/* biome-ignore lint/performance/noImgElement: ImageResponse embeds image bytes. */}
        <img
          alt=""
          style={{ borderRadius: 160 }}
          width="320"
          height="320"
          src={`data:image/jpeg;base64,${mark.toString("base64")}`}
        />
      </div>
    </div>,
    size,
  );
}
