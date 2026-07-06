"use client";

import dynamic from "next/dynamic";
import P3Menu from "@/components/P3Menu";
import { usePageTransition, TransitionOverlay } from "@/components/PageTransition";

const MenuBackground = dynamic(() => import("@/components/three/MenuBackground"), { ssr: false });

export default function HomePage() {
  const { overlayRef, navigateTo } = usePageTransition();

  const handleNavigate = (page, variant) => {
    // external links
    if (page.startsWith("http")) {
      window.open(page, "_blank");
      return;
    }
    if (page === "#") return;
    navigateTo(page, variant);
  };

  return (
    <div className="page-wrapper">
      <MenuBackground />
      <P3Menu onNavigate={handleNavigate} />
      <TransitionOverlay overlayRef={overlayRef} />
    </div>
  );
}
