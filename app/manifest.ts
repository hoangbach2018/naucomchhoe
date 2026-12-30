import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nhật ký bé Mây",
    short_name: "Bé Mây",
    description: "Ghi nhanh hoạt động hằng ngày của bé Mây (đái, ỉa, ăn, hút sữa, ti, bỉm, ngủ, dậy).",
    start_url: "/",
    display: "standalone",
    background_color: "#f0f7ff",
    theme_color: "#38bdf8",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
