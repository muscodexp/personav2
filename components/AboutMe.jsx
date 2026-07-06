"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import styles from "./AboutMe.module.css";

const CHARS = ["/assets/char1.png", "/assets/char2.png", "/assets/char3.png"];
const MAIN_IMAGES = ["/assets/mainm.jpeg", "/assets/mainm2.jpeg", "/assets/mainf.jpeg"];

const REVEAL_CONTENT = [
  { upper: ["name moneybagg", "age:23"], lower: "major: computer science" },
  {
    upper: [
      "Cleopatra lived closer to the Moon landing than to the building of the pyramids.",
      "Vikings kept cats on ships for pest control (and vibes).",
      "In medieval Europe, animals could be put on trial for crimes",
    ],
    lower: "abbove is some history fun fact",
  },
  {
    upper: [
      "Oxford University founding is older than the Aztec Empire.",
      "The shortest war in history lasted 38–45 minutes (Britain vs Zanzibar).",
      "Humans have been writing for ~5,000 years",
    ],
    lower: "yes it's a place holder",
  },
];

const ROLES = [
  { text: "LEADER" },
  { text: "PARTY" },
  { text: "PARTY" },
];

const ITEMS = [
  { id: "twitch",    label: "ABOUT ME" },
  { id: "instagram", label: "FUN FACT ABOUT ME" },
  { id: "tiktok",    label: "WIRED FACT ABOUT ME" },
];

export default function AboutMe() {
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const router = useRouter();
  const barsRef = useRef([]);

  const isMobile = typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;

  const handleBarClick = (index) => {
    if (isMobile && active === index) {
      setRevealed((prev) => !prev);
      return;
    }
    setActive(index);
    if (isMobile) setRevealed(false);
  };

  /* ── GSAP slide-in entrance ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        barsRef.current,
        { x: "-100%" },
        {
          x: "0%",
          duration: 0.55,
          stagger: 0.08,
          ease: "power2.out",
          delay: 0.06,
          onComplete: () => setMounted(true),
        }
      );
    });
    return () => ctx.revert();
  }, []);

  /* ── Keyboard ── */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "ArrowUp") setActive((i) => Math.max(0, i - 1));
      if (e.key === "ArrowDown") setActive((i) => Math.min(ITEMS.length - 1, i + 1));
      if (e.key === "Enter" || e.key === "ArrowRight") setRevealed(true);
      if (e.key === "ArrowLeft") {
        if (revealed) setRevealed(false);
        else router.back();
      }
      if (e.key === "Escape" || e.key === "Backspace") router.back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, router, revealed]);

  return (
    <>
      {revealed && <div key={`dim-${active}`} className={styles.dim} />}

      {revealed && (
        <div key={`panel-${active}`} className={`${styles.revealPanel} ${mounted ? styles.mounted : ""}`}>
          <div className={styles.revealUpperBar}>
            {REVEAL_CONTENT[active].upper.map((line) => (
              <div className={styles.revealUpperLine} key={line}>{line}</div>
            ))}
          </div>
          <div className={styles.revealLowerBar}>{REVEAL_CONTENT[active].lower}</div>
        </div>
      )}

      {revealed && (
        <div key={`nav-${active}`} className={styles.rightNav}>
          <span className={`${styles.navArrow} ${styles.left}`}>◄</span>
          <span className={styles.navBtn}>LB</span>
          <span className={styles.navDot} />
          <span className={styles.navBtn}>RB</span>
          <span className={`${styles.navArrow} ${styles.right}`}>►</span>
        </div>
      )}

      {revealed && (
        <div key={`portrait-${active}`} className={`${styles.portraitShell} ${mounted ? styles.mounted : ""}`}>
          <img className={styles.portrait} src={MAIN_IMAGES[active]} alt="" />
        </div>
      )}

      <div className={styles.root} role="navigation">
        {ITEMS.map((item, i) => (
          <div
            key={item.id}
            ref={(el) => (barsRef.current[i] = el)}
            className={`${styles.barOuter} ${active === i ? styles.active : ""}`}
            onClick={() => handleBarClick(i)}
            onMouseEnter={() => setActive(i)}
          >
            <div className={styles.barRed} />
            <div className={styles.bar}>
              <img className={styles.char} src={CHARS[i]} alt="" />
              <div className={styles.barFill} />
              <div className={styles.barShade} />
              <div className={styles.barContent}>
                <div className={styles.role}>{ROLES[i].text}</div>
                <div className={styles.main}>
                  <div className={styles.mainTop}>
                    <div className={styles.label}>{item.label}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className={`${styles.footer} ${mounted ? styles.mounted : ""}`}>
        <div className={styles.footerRow}><span className={styles.footerKey}>↑↓</span><span>SELECT</span></div>
        <div className={styles.footerRow}><span className={styles.footerKey}>↵</span><span>REVEAL</span></div>
        <div className={styles.footerRow}><span className={styles.footerKey}>ESC</span><span>BACK</span></div>
      </div>

      <div className={styles.mobileControls} aria-label="About mobile controls">
        <button className={styles.mobileBtn} type="button" onClick={() => router.back()}>BACK</button>
        <button className={styles.mobileBtn} type="button" onClick={() => setRevealed((prev) => !prev)}>
          {revealed ? "HIDE" : "REVEAL"}
        </button>
      </div>
    </>
  );
}
