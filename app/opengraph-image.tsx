import { ImageResponse } from "next/og";

export const alt = "Scoreboard: live event rankings you can share and download";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          background: "#F3EFE4",
          color: "#16130F",
        }}
      >
        <div
          style={{
            width: 18,
            height: "100%",
            background: "#1F4E5A",
          }}
        />
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: "64px 72px",
            width: "100%",
            height: "100%",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                width: 56,
                height: 56,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: "#1F4E5A",
                color: "#FFFFFF",
                borderRadius: 14,
                fontSize: 28,
                fontWeight: 700,
              }}
            >
              S
            </div>
            <div style={{ display: "flex", fontSize: 28, fontWeight: 600, letterSpacing: -0.4 }}>
              Scoreboard
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                display: "flex",
                fontSize: 64,
                fontWeight: 800,
                lineHeight: 1.05,
                letterSpacing: -1.4,
                maxWidth: 980,
              }}
            >
              Live rankings for any event
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 28,
                color: "#6D665A",
                lineHeight: 1.35,
                maxWidth: 860,
              }}
            >
              Create a board, share a public link, download PDF or PowerPoint.
            </div>
          </div>

          <div style={{ display: "flex", gap: 12 }}>
            <div
              style={{
                display: "flex",
                background: "#C9A227",
                color: "#16130F",
                borderRadius: 999,
                padding: "10px 20px",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              1st
            </div>
            <div
              style={{
                display: "flex",
                background: "#8D929B",
                color: "#FFFFFF",
                borderRadius: 999,
                padding: "10px 20px",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              2nd
            </div>
            <div
              style={{
                display: "flex",
                background: "#B56D32",
                color: "#FFFFFF",
                borderRadius: 999,
                padding: "10px 20px",
                fontSize: 22,
                fontWeight: 700,
              }}
            >
              3rd
            </div>
          </div>
        </div>
      </div>
    ),
    size
  );
}
