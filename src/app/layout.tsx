import type { Metadata, Viewport } from "next";
import "./globals.css";
import { TaanalProvider } from "@/context/TaanalContext";
import { ToastRegion } from "@/components/ui/ToastRegion";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://taanal.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Taanal — Choisis. Soutiens. Fais émerger.",
    template: "%s · Taanal",
  },
  description:
    "Une identité vive pour révéler les créateurs. Un langage clair pour éclairer les marques. Découverte Zap 10–15s, votes transparents et comparateur Versus en PWA mobile.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Taanal",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    title: "Taanal — Choisis. Soutiens. Fais émerger.",
    description:
      "Révéler les talents par le choix des publics. Pré-inscription pilote & MVP Mobile PWA interactif.",
    type: "website",
    locale: "fr_FR",
    siteName: "Taanal",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F3F4F6" },
    { media: "(prefers-color-scheme: dark)", color: "#0F172A" },
  ],
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <TaanalProvider>
          {children}
          <ToastRegion />
        </TaanalProvider>
      </body>
    </html>
  );
}
