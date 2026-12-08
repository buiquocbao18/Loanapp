import { ImageResponse } from "next/og";
import { IconArt } from "@/lib/iconArt";

// Favicon và icon cho Android / PWA.
export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(<IconArt size={512} />, { ...size });
}
