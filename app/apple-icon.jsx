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
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#F97316",
          borderRadius: 40,
        }}
      >
        <svg
          width="140"
          height="140"
          viewBox="0 0 64 64"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <rect x="6" y="6" width="21" height="21" rx="5" fill="#FFFFFF" />
          <rect x="12.5" y="12.5" width="8" height="8" rx="2" fill="#0A0A0A" />

          <rect x="37" y="6" width="21" height="21" rx="5" fill="#FFFFFF" />
          <rect x="43.5" y="12.5" width="8" height="8" rx="2" fill="#0A0A0A" />

          <rect x="6" y="37" width="21" height="21" rx="5" fill="#FFFFFF" />
          <rect x="12.5" y="43.5" width="8" height="8" rx="2" fill="#0A0A0A" />

          <rect x="37" y="37" width="9" height="9" rx="2.2" fill="#0A0A0A" />
          <rect x="49" y="37" width="9" height="9" rx="2.2" fill="#FFFFFF" />
          <rect x="37" y="49" width="9" height="9" rx="2.2" fill="#FFFFFF" />
          <rect x="49" y="49" width="9" height="9" rx="2.2" fill="#0A0A0A" />
        </svg>
      </div>
    ),
    {
      ...size,
    }
  );
}
