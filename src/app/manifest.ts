import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "tuku.donat — Pesan Donat & Kopi Tanpa Antre",
    short_name: "tuku.donat",
    description:
      "Aplikasi PWA resmi tuku.donat untuk pesan donat kentang lumer, box hemat, dan kopi susu secara cepat.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FAF8F5",
    theme_color: "#4A2C2A",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
