import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Sổ nợ",
    short_name: "Sổ nợ",
    description: "Quản lý nợ bạn bè",
    start_url: "/",
    display: "standalone",
    background_color: "#e9eaee",
    theme_color: "#148a52",
    icons: [
      { src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
