"use client";

import dynamic from "next/dynamic";
import Socials from "@/components/Socials";

const SocialsBackground = dynamic(() => import("@/components/three/SocialsBackground"), { ssr: false });

export default function SocialsPage() {
  return (
    <div className="page-wrapper">
      <SocialsBackground />
      <Socials />
    </div>
  );
}
