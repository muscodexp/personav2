"use client";

import dynamic from "next/dynamic";
import ResumePage from "@/components/ResumePage";

const ResumeBackground = dynamic(() => import("@/components/three/ResumeBackground"), { ssr: false });

export default function ResumeRoute() {
  return (
    <div className="page-wrapper">
      <ResumeBackground />
      <ResumePage />
    </div>
  );
}
