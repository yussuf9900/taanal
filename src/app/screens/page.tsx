import type { Metadata } from "next";
import { ScreensGalleryClient } from "@/components/screens/ScreensGalleryClient";

export const metadata: Metadata = {
  title: "Galerie des 19 écrans",
  description:
    "Storyboard interactif des 19 écrans du projet Taanal (Landing Pré-inscription, MVP Mobile PWA, Studio Créateur et Suite SaaS Business).",
};

export default function ScreensPage() {
  return <ScreensGalleryClient />;
}
