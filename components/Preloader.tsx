"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { useLenis } from "./Providers";

// What the first screen needs, so the hero never pops in half-loaded.
const PRELOAD = ["/img/hero.webp", "/brand/logo-light.png", "/brand/leaves.png"];

export const READY_EVENT = "heidhof:ready";

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const leaves = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(0);
  const [gone, setGone] = useState(false);
  const lenis = useLenis();

  useEffect(() => {
    window.scrollTo(0, 0);
    lenis.current?.stop();
    const shown = { v: 0 };
    const target = { v: 0 };
    let loaded = 0;

    // Ease the visible counter toward the real progress so it always feels smooth.
    const tick = () => {
      shown.v += (target.v - shown.v) * 0.1;
      setPct(Math.min(100, Math.round(shown.v)));
      if (leaves.current) leaves.current.style.clipPath = `inset(${100 - shown.v}% 0 0 0)`;
    };
    gsap.ticker.add(tick);

    const minTime = new Promise((r) => setTimeout(r, 1600));
    const loads = PRELOAD.map(
      (src) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          img.onload = img.onerror = () => {
            loaded++;
            target.v = (loaded / PRELOAD.length) * 100;
            resolve();
          };
          img.src = src;
        }),
    );

    let cancelled = false;
    Promise.all([minTime, ...loads]).then(() => {
      target.v = 100;
      setTimeout(() => {
        if (cancelled) return;
        gsap.ticker.remove(tick);
        setPct(100);
        if (leaves.current) leaves.current.style.clipPath = "inset(0% 0 0 0)";
        gsap
          .timeline({
            onComplete: () => {
              setGone(true);
              lenis.current?.start();
            },
          })
          .to(".preloader__word span", { yPercent: -110, duration: 0.6, stagger: 0.05, ease: "power3.in" })
          .to(".preloader__mark, .preloader__meta", { opacity: 0, y: -20, duration: 0.5, ease: "power2.in" }, "<0.1")
          .call(() => window.dispatchEvent(new Event(READY_EVENT)), [], "-=0.1")
          .to(".preloader__panel", { yPercent: -100, duration: 1.1, stagger: 0.08, ease: "expo.inOut" }, "-=0.15");
      }, 300);
    });

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
    };
  }, [lenis]);

  if (gone) return null;

  return (
    <div className="preloader" ref={root} aria-live="polite" aria-label="Seite wird geladen">
      {/* The ink panel lifts first and uncovers a thin gold one beneath it. */}
      <div className="preloader__panel preloader__panel--ink" />
      <div className="preloader__panel preloader__panel--gold" />
      <div className="preloader__inner">
        <div className="preloader__mark">
          <img className="base" src="/brand/leaves.png" alt="" />
          <div className="fill" ref={leaves}>
            <img src="/brand/leaves.png" alt="" />
          </div>
        </div>
        <div className="preloader__word" aria-hidden>
          {"HEIDHOF".split("").map((c, i) => (
            <span key={i}>{c}</span>
          ))}
        </div>
        <div className="preloader__meta">
          <span>Milano · Herzogenrath</span>
          <b>{String(pct).padStart(3, "0")}</b>
        </div>
      </div>
    </div>
  );
}
