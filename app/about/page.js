"use client";

import dynamic from "next/dynamic";
import AboutMe from "@/components/AboutMe";

const AboutBackground = dynamic(() => import("@/components/three/AboutBackground"), { ssr: false });

export default function AboutPage() {
  return (
    <div className="page-wrapper">
      <AboutBackground />
      <AboutMe />
    </div>
  );
}
