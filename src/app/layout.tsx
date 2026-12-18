import type { Metadata, Viewport } from "next";
import "./globals.css";
import { BottomNavigation } from "@/components/BottomNavigation";
import { FloatingCartBar } from "@/components/FloatingCartBar";
import { PwaRegisterAndPrompt } from "@/components/PwaRegisterAndPrompt";
import { AuthProvider } from "@/components/AuthProvider";

export const metadata: Metadata = {
  title: "tuku.donat — Pesan Donat Tanpa Antre",
  description:
    "Aplikasi PWA resmi tuku.donat. Pesan donat pilihan dan Paket Bundling 10K (3 donat Rp10.000) untuk Pick-up atau Delivery.",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "tuku.donat",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  themeColor: "#4A2C2A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="font-sans antialiased">
        <AuthProvider>
          <div className="relative mx-auto min-h-dvh w-full max-w-[430px] bg-cream pb-24 shadow-2xl">
            <PwaRegisterAndPrompt />
            <main>{children}</main>
            <FloatingCartBar />
            <BottomNavigation />
          </div>
        </AuthProvider>
      </body>
    </html>
  );
}
