"use client";

import { useRef, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import gsap from "gsap";

/* ─────────────────────────────────────────
   GSAP-powered route transitions.
   Each variant animates coloured overlay
   panels with the original clip-path /
   skew / wipe effects, then navigates.
   ───────────────────────────────────────── */

const VARIANTS = {
  default: [
    { color: "#0d1a3a", delay: 0 },
    { color: "#1a6aff", delay: 0.05 },
    { color: "#7dd4fc", delay: 0.1 },
  ],
  about: [
    { color: "#00184c", top: "-12vh", left: "-18vw", width: "86vw", height: "26vh", delay: 0 },
    { color: "#53edff", top: "24vh", left: "-10vw", width: "72vw", height: "26vh", delay: 0.05 },
    { color: "#ffffff", top: "58vh", left: "-14vw", width: "82vw", height: "26vh", delay: 0.1 },
  ],
  resume: [
    { color: "#0f1760", top: "14vh", delay: 0 },
    { color: "#7ff6ff", top: "31vh", delay: 0.05 },
    { color: "#ffffff", top: "48vh", delay: 0.1 },
    { color: "#0f1760", top: "65vh", delay: 0.15 },
  ],
  socials: [
    { color: "#00184c", left: "72vw", width: "24vw", delay: 0 },
    { color: "#00dff7", left: "80vw", width: "14vw", delay: 0.06 },
    { color: "#ffffff", left: "88vw", width: "8vw", delay: 0.12 },
  ],
};

function getBlockStyle(variant, block, i) {
  if (variant === "about") {
    return {
      position: "absolute",
      top: block.top,
      left: block.left,
      width: block.width,
      height: block.height,
      background: block.color,
      zIndex: 9999 - i,
      clipPath: "polygon(0 0, 100% 0, calc(100% - 120px) 100%, 0 100%)",
      transform: "rotate(-18deg)",
      transformOrigin: "left center",
      opacity: 0,
    };
  }
  if (variant === "resume") {
    return {
      position: "absolute",
      left: "-6vw",
      top: block.top,
      width: "78vw",
      height: "14vh",
      background: block.color,
      zIndex: 9999 - i,
      clipPath: "polygon(0 0, 97% 0, 100% 100%, 3% 100%)",
      boxShadow: block.color === "#ffffff" ? "10px 0 0 #d63232" : "none",
      opacity: 0,
    };
  }
  if (variant === "socials") {
    return {
      position: "absolute",
      top: "-6vh",
      left: block.left,
      width: block.width,
      height: "112vh",
      background: block.color,
      zIndex: 9999 - i,
      transform: "skewX(-16deg)",
      transformOrigin: "top",
      opacity: 0,
    };
  }
  // default — horizontal wipe
  return {
    position: "absolute",
    inset: 0,
    background: block.color,
    zIndex: 9999 - i,
    transformOrigin: "left",
    transform: "scaleX(0)",
  };
}

function animateBlocks(variant, refs, onComplete) {
  const tl = gsap.timeline({ onComplete });

  refs.forEach((el, i) => {
    if (!el) return;
    const block = VARIANTS[variant][i];

    if (variant === "default") {
      tl.to(el, {
        scaleX: 1,
        duration: 0.18,
        ease: "power3.inOut",
      }, block.delay)
        .to(el, {
          scaleX: 0,
          transformOrigin: "right",
          duration: 0.18,
          ease: "power3.inOut",
        }, block.delay + 0.2);
    } else if (variant === "about") {
      tl.fromTo(el, { x: -600, opacity: 1 }, {
        x: 0,
        opacity: 1,
        duration: 0.35,
        ease: "power2.out",
      }, block.delay)
        .to(el, {
          opacity: 0,
          duration: 0.16,
          ease: "power1.in",
        }, block.delay + 0.35);
    } else if (variant === "resume") {
      tl.fromTo(el, { x: -1000, opacity: 1 }, {
        x: 0,
        opacity: 1,
        duration: 0.3,
        ease: "power2.out",
      }, block.delay)
        .to(el, {
          x: 1000,
          duration: 0.2,
          ease: "power2.in",
        }, block.delay + 0.38);
    } else if (variant === "socials") {
      tl.fromTo(el, { y: -1400, opacity: 1 }, {
        y: 0,
        opacity: 1,
        duration: 0.24,
        ease: "power2.out",
      }, block.delay)
        .to(el, {
          y: 1400,
          duration: 0.22,
          ease: "power2.in",
        }, block.delay + 0.3);
    }
  });

  return tl;
}

/* ── Hook: imperative navigation with transition ── */
export function usePageTransition() {
  const router = useRouter();
  const overlayRef = useRef(null);

  const navigateTo = useCallback((path, variant = "default") => {
    const overlay = overlayRef.current;
    if (!overlay) { router.push(path); return; }

    // clear previous blocks
    overlay.innerHTML = "";

    const blocks = VARIANTS[variant] || VARIANTS.default;
    const blockEls = blocks.map((block, i) => {
      const el = document.createElement("div");
      Object.assign(el.style, getBlockStyle(variant, block, i));
      overlay.appendChild(el);
      return el;
    });

    animateBlocks(variant, blockEls, () => {
      router.push(path);
      // clean up after navigation
      setTimeout(() => { if (overlay) overlay.innerHTML = ""; }, 100);
    });
  }, [router]);

  return { overlayRef, navigateTo };
}

/* ── Overlay container component ── */
export function TransitionOverlay({ overlayRef }) {
  return <div ref={overlayRef} className="transition-overlay" />;
}
