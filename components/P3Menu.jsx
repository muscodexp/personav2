"use client";

import { useState, useEffect, useRef } from "react";
import gsap from "gsap";
import styles from "./P3Menu.module.css";

const ITEMS = [
  { id: "about",    label: "ABOUT ME",      page: "/about",   variant: "about",   fontSize: 80, offsetX: 0,  offsetY: 0,  skew: -6,  skewY: 10  },
  { id: "resume",   label: "RESUME",        page: "/resume",  variant: "resume",  fontSize: 66, offsetX: 20, offsetY: 8,  skew: -11, skewY: -10 },
  { id: "github",   label: "GITHUB LINK",   page: "https://github.com/yourname", variant: "default", fontSize: 68, offsetX: 8,  offsetY: 6,  skew: 0,   skewY: -4  },
  { id: "socials",  label: "SOCIALS",       page: "/socials", variant: "socials", fontSize: 74, offsetX: 16, offsetY: 8,  skew: -3,  skewY: 5   },
  { id: "sideproj", label: "SIDE PROJECTS", page: "#",        variant: "default", fontSize: 56, offsetX: 10, offsetY: 6,  skew: -4,  skewY: 7   },
];

const CLIP_SHAPE = (w, h) => `polygon(0px 0px, ${w}px ${h * 0.5}px, 0px ${h}px)`;

export default function P3Menu({ onNavigate }) {
  const [active, setActive] = useState(0);
  const [animKey, setAnimKey] = useState(0);
  const menuRef = useRef(null);
  const rowsRef = useRef([]);
  const mountedRef = useRef(false);

  const activate = (idx) => {
    setActive(idx);
    setAnimKey((k) => k + 1);
  };

  /* ── GSAP stagger entrance ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        rowsRef.current,
        { opacity: 0, x: 36 },
        {
          opacity: 1,
          x: 0,
          duration: 0.38,
          stagger: 0.08,
          ease: "power2.out",
          delay: 0.8,
          onComplete: () => { mountedRef.current = true; },
        }
      );
    }, menuRef);
    return () => ctx.revert();
  }, []);

  /* ── Keyboard navigation ── */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowUp") activate(Math.max(0, active - 1));
      if (e.key === "ArrowDown") activate(Math.min(ITEMS.length - 1, active + 1));
      if (e.key === "Enter") {
        const item = ITEMS[active];
        onNavigate?.(item.page, item.variant);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, onNavigate]);

  return (
    <div className={styles.overlay} ref={menuRef}>
      <div className={styles.nameTag}>
        <span>mustafa&apos;s</span>
        <span>persona</span>
      </div>
      <div className={styles.stripe} />
      <div className={styles.stripe2} />

      <nav className={styles.menu}>
        {ITEMS.map((item, i) => {
          const isActive = active === i;
          const dist = Math.abs(i - active);
          const opacity = isActive ? 1 : Math.max(0.5, 1 - dist * 0.2);
          const estW = item.label.length * item.fontSize * 0.6 + 80;
          const estH = item.fontSize * 0.94;
          const clip = CLIP_SHAPE(estW, estH);

          return (
            <a
              key={item.id}
              href="#"
              ref={(el) => (rowsRef.current[i] = el)}
              className={`${styles.row} ${isActive ? styles.active : ""}`}
              style={{ marginRight: item.offsetX, marginTop: item.offsetY }}
              onClick={(e) => {
                e.preventDefault();
                onNavigate?.(item.page, item.variant);
              }}
              onMouseEnter={() => activate(i)}
              aria-current={isActive ? "page" : undefined}
            >
              <div className={styles.glow} />
              <div
                className={styles.skewWrap}
                style={{ transform: `skewX(${item.skew}deg) skewY(${item.skewY}deg)` }}
              >
                <div
                  key={isActive ? `pop-${i}-${animKey}` : `idle-${i}`}
                  className={`${styles.shadowTri} ${isActive ? styles.pop : ""}`}
                  style={{ width: estW, height: estH, clipPath: clip }}
                />
                <div
                  className={styles.highlight}
                  style={{
                    width: estW,
                    height: estH,
                    clipPath: clip,
                    transform: `translateY(-50%) scaleX(${isActive ? 1 : 0})`,
                  }}
                />
                <div className={styles.labelWrap} style={{ opacity }}>
                  <span
                    className={`${styles.labelBase} ${styles.labelDark}`}
                    style={{ fontSize: item.fontSize }}
                  >
                    {item.label}
                  </span>
                  <span
                    className={`${styles.labelBase} ${styles.labelBright}`}
                    style={{ fontSize: item.fontSize, clipPath: clip }}
                  >
                    {item.label}
                  </span>
                </div>
              </div>
            </a>
          );
        })}
      </nav>

      <div className={`${styles.hint} ${mountedRef.current ? styles.mounted : ""}`}>
        <div className={styles.hintRow}>
          <span className={styles.hintKey}>↑↓</span>
          <span>NAVIGATE</span>
        </div>
        <div className={styles.hintRow}>
          <span className={styles.hintKey}>↵</span>
          <span>CONFIRM</span>
        </div>
      </div>
    </div>
  );
}
