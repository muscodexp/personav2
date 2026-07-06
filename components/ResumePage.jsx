"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import gsap from "gsap";
import styles from "./ResumePage.module.css";

const ITEMS = [
  { id: "i",   badge: "I",   title: "EDUCATION",  subtitle: "طليب ال علم", rank: 3 },
  { id: "ii",  badge: "II",  title: "SKILLS",     subtitle: "Robotics / Design / Economics", rank: 4 },
  { id: "iii", badge: "III", title: "PROJECTS",   subtitle: "Featured Work", rank: 3 },
  { id: "iv",  badge: "IV",  title: "EXPERIENCE", subtitle: "Internships / Roles", rank: 4 },
];

const EDUCATION_ROWS = [
  { index: "01", title: "BSc Mechanical Engineering", status: "In Progress" },
  { index: "02", title: "中文话", status: "In Progress" },
  { index: "03", title: "Religion, History, Strategy", status: "In Progress" },
  { index: "04", title: "Specialty Design", status: "In Progress" },
];

export default function ResumePage() {
  const router = useRouter();
  const [active, setActive] = useState(1);
  const [mounted, setMounted] = useState(false);
  const maskRef = useRef(null);
  const tagRef = useRef(null);
  const cardsRef = useRef([]);

  /* ── GSAP circle-reveal entry + card stagger ── */
  useEffect(() => {
    const ctx = gsap.context(() => {
      // Circle reveal mask
      if (maskRef.current) {
        gsap.fromTo(
          maskRef.current,
          { clipPath: "circle(0% at 50% 50%)" },
          {
            clipPath: "circle(150% at 50% 50%)",
            duration: 1.2,
            ease: "power2.out",
          }
        );
      }

      // LIST tag
      if (tagRef.current) {
        gsap.fromTo(
          tagRef.current,
          { opacity: 0, x: -24 },
          { opacity: 1, x: 0, duration: 0.35, ease: "power2.out", delay: 0.3 }
        );
      }

      // Cards stagger
      gsap.fromTo(
        cardsRef.current.filter(Boolean),
        { opacity: 0, x: -48 },
        {
          opacity: 1,
          x: 0,
          duration: 0.4,
          stagger: 0.055,
          ease: "power2.out",
          delay: 0.35,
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
      if (e.key === "ArrowLeft" || e.key === "Escape" || e.key === "Backspace") router.back();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [router]);

  return (
    <>
      {/* Circle reveal mask */}
      <div ref={maskRef} className={styles.entryMask} aria-hidden="true" />

      <div className={styles.overlay}>
        <div className={styles.stack}>
          <div ref={tagRef} className={styles.listTag}>LIST</div>
          {ITEMS.map((item, index) => (
            <div
              key={item.id}
              ref={(el) => (cardsRef.current[index] = el)}
              className={`${styles.cardWrap} ${active === index ? styles.active : ""}`}
              onMouseEnter={() => setActive(index)}
              onClick={() => setActive(index)}
            >
              <div className={styles.card}>
                <div className={styles.badge}>
                  <div className={styles.badgeText}>{item.badge}</div>
                </div>
                <div className={styles.cardInner}>
                  <div className={styles.title}>{item.title}</div>
                  <div className={styles.rank}>
                    <div className={styles.rankLabel}>RANK</div>
                    <div className={styles.rankNumber}>{item.rank}</div>
                  </div>
                </div>
                <div className={styles.subtitleBar}>
                  <div className={styles.subtitle}>{item.subtitle}</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {active === 0 && (
          <div className={styles.detailPanel}>
            <div className={styles.detailTop}>
              <div className={styles.detailTopIndex}>01</div>
              <div className={styles.detailTopTitle}>EDUCATION LOG</div>
              <div className={styles.detailTopProgress}>3/4</div>
            </div>
            <div className={styles.detailList}>
              {EDUCATION_ROWS.map((row) => (
                <div className={styles.detailRow} key={row.index}>
                  <div className={styles.detailRowIndex}>{row.index}</div>
                  <div className={styles.detailRowTitle}>{row.title}</div>
                  <div className={styles.detailStatus}>{row.status}</div>
                </div>
              ))}
            </div>
            <div className={styles.detailBottom}>
              <div className={styles.detailBottomTitle}>CURRENT LEARNING</div>
              <div className={styles.detailBullets}>
                <div className={styles.detailBullet}>- SLAM, MPC/MPPI, CAD, PCB, next.js</div>
                <div className={styles.detailBullet}>- Three Kingdoms, Red Chamber, Condor Heros</div>
                <div className={styles.detailBullet}>- Ihya Ulum ud-Din, Captured Thoughts, Prophetic Dreams, Nasihat Al Mulk</div>
                <div className={styles.detailBullet}>- Underactuated Robotics, Convex Optimization, Compliant Mechanisms, Multi-Physics Modeling, Tensegrity Machines</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className={styles.mobileControls} aria-label="Resume mobile controls">
        <button className={styles.mobileBtn} type="button" onClick={() => router.back()}>BACK</button>
      </div>
    </>
  );
}
