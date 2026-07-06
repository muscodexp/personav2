"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import styles from "./Socials.module.css";

const CHARS = ["/assets/char1.png", "/assets/char2.png", "/assets/char3.png"];

const ROLES = [
  { text: "LEADER" },
  { text: "PARTY" },
  { text: "PARTY" },
];

const ITEMS = [
  {
    id: "twitch", label: "TWITCH", handle: "@yourname", href: "https://twitch.tv/yourname",
    icon: "🎮", barIcon: "/assets/icon1.png", bars: 1, newBars: [0], counts: ["56"],
    links: ["twitch.tv/videos/2041837265"],
    stats: [
      { tag: "FOL", value: "1.2K", color: "#9147ff" },
      { tag: "VWR", value: "042",  color: "#bf94ff" },
    ],
  },
  {
    id: "instagram", label: "INSTAGRAM", handle: "@yourhandle", href: "https://instagram.com/yourhandle",
    icon: "📷", barIcon: "/assets/icon2.png", bars: 5, newBars: [1, 2],
    counts: ["3.4M", "2.5M", "676K", "412K", "198K"],
    links: ["instagram.com/p/C4xQmRrNk2a", "instagram.com/p/C3wLpBsOj7f", "instagram.com/reel/C2vKoArMi6e", "instagram.com/p/C1uJnZqLh5d", "instagram.com/reel/C0tImYpKg4c"],
    stats: [
      { tag: "FOL", value: "3.4K", color: "#e1306c" },
      { tag: "PST", value: "128",  color: "#f77737" },
    ],
  },
  {
    id: "tiktok", label: "TIKTOK", handle: "@yourhandle", href: "https://tiktok.com/@yourhandle",
    icon: "🎵", barIcon: "/assets/icon3.png", bars: 7, newBars: [0, 3, 5, 6],
    counts: ["5.1M", "3.7M", "2.2M", "1.4M", "831K", "490K", "217K"],
    links: ["tiktok.com/@yourhandle/video/7318492016374859054", "tiktok.com/@yourhandle/video/7305837261940183342", "tiktok.com/@yourhandle/video/7291046385720348974", "tiktok.com/@yourhandle/video/7278392047163820334", "tiktok.com/@yourhandle/video/7264819203847165742", "tiktok.com/@yourhandle/video/7251047382916430126", "tiktok.com/@yourhandle/video/7237294018463851822"],
    stats: [
      { tag: "FOL", value: "8.9K", color: "#00f2ea" },
      { tag: "LKS", value: "52K",  color: "#ff0050" },
    ],
  },
];

export default function Socials() {
  const [active, setActive] = useState(0);
  const [mounted, setMounted] = useState(false);
  const [activeInfoBar, setActiveInfoBar] = useState(0);
  const [focus, setFocus] = useState("left");
  const router = useRouter();
  const barsRef = useRef([]);

  const isMobile = typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches;

  /* ── GSAP slide-in ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        barsRef.current.filter(Boolean),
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
      if (focus === "left") {
        if (e.key === "ArrowUp")    setActive((i) => Math.max(0, i - 1));
        if (e.key === "ArrowDown")  setActive((i) => Math.min(ITEMS.length - 1, i + 1));
        if (e.key === "ArrowRight") { setFocus("right"); setActiveInfoBar(0); }
        if (e.key === "Enter")      window.open(ITEMS[active].href, "_blank");
      } else {
        const barCount = ITEMS[active].bars;
        if (e.key === "ArrowUp")   setActiveInfoBar((i) => Math.max(0, i - 1));
        if (e.key === "ArrowDown") setActiveInfoBar((i) => Math.min(barCount - 1, i + 1));
        if (e.key === "ArrowLeft") setFocus("left");
        if (e.key === "Enter")     window.open("https://" + ITEMS[active].links[activeInfoBar], "_blank");
      }
      if ((e.key === "ArrowLeft" && focus === "left") || e.key === "Escape" || e.key === "Backspace") {
        router.back();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [active, router, focus, activeInfoBar]);

  return (
    <>
      <div className={styles.root} role="navigation">
        {ITEMS.map((item, i) => (
          <div
            key={item.id}
            ref={(el) => (barsRef.current[i] = el)}
            className={`${styles.barOuter} ${active === i ? styles.active : ""}`}
            onClick={() => {
              if (active === i) window.open(item.href, "_blank");
              else setActive(i);
            }}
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
                    <div className={styles.icon}>{item.icon}</div>
                    <div className={styles.label}>{item.label}</div>
                  </div>
                </div>
                <div className={styles.stats}>
                  {item.stats.map((s) => (
                    <div className={styles.stat} key={s.tag}>
                      <div className={styles.statTop}>
                        <span className={styles.statTag} style={{ color: s.color, borderColor: s.color }}>{s.tag}</span>
                        <span className={styles.statNum}>{s.value}</span>
                      </div>
                      <div className={styles.statBars}>
                        <div className={styles.statBarColor} style={{ background: s.color }} />
                        <div className={styles.statBarBlack} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {mounted && (
        <div className={styles.rightNav} key={active}>
          <span className={`${styles.navArrow} ${styles.left}`}>◄</span>
          <span className={styles.navBtn}>LB</span>
          <span className={styles.navLabel}>{ITEMS[active].label}</span>
          <span className={styles.navBtn}>RB</span>
          <span className={`${styles.navArrow} ${styles.right}`}>►</span>
        </div>
      )}

      {mounted && (
        <div className={styles.infoPanel} key={`panel-${active}`}>
          {Array.from({ length: ITEMS[active].bars }).map((_, i) => (
            <div
              className={`${styles.infoBarWrap} ${activeInfoBar === i ? styles.selected : ""}`}
              key={`bar-${active}-${i}`}
              style={{ animationDelay: `${i * 50}ms` }}
              onClick={() => {
                if (isMobile || activeInfoBar === i) {
                  window.open("https://" + ITEMS[active].links[i], "_blank");
                  return;
                }
                setActiveInfoBar(i);
              }}
              onMouseEnter={() => setActiveInfoBar(i)}
            >
              {ITEMS[active].newBars.includes(i) && (
                <img className={styles.infoBarNew} src="/assets/newsign.png" alt="" />
              )}
              <div className={styles.infoBar}>
                <img className={styles.infoBarIcon} src={ITEMS[active].barIcon} alt="" />
                <span className={styles.infoBarText}>{ITEMS[active].links[i].slice(0, 10)}...</span>
                <span className={styles.infoBarBox}>VIEWS</span>
                <span className={styles.infoBarCount}>{ITEMS[active].counts[i]}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className={`${styles.footer} ${mounted ? styles.mounted : ""}`}>
        <div className={styles.footerRow}><span className={styles.footerKey}>↑↓</span><span>SELECT</span></div>
        <div className={styles.footerRow}><span className={styles.footerKey}>↵</span><span>OPEN</span></div>
        <div className={styles.footerRow}><span className={styles.footerKey}>ESC</span><span>BACK</span></div>
      </div>

      <div className={styles.mobileControls} aria-label="Socials mobile controls">
        <button className={styles.mobileBtn} type="button" onClick={() => router.back()}>BACK</button>
        <button className={styles.mobileBtn} type="button" onClick={() => window.open(ITEMS[active].href, "_blank")}>OPEN</button>
      </div>
    </>
  );
}
