"use client";

import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { marquee } from "@/data/site";

const SPEED = 70; // px per second at rest
const COPIES = 4; // enough copies that one group's width always covers wide screens

// Endless ribbon of dish names. It drifts on its own and speeds up (or reverses) with scroll velocity.
export default function Marquee() {
  const track = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    const el = track.current!;
    const group = el.children[0] as HTMLElement;
    let x = 0;
    let boost = 0;
    const st = ScrollTrigger.create({
      trigger: el,
      start: "top bottom",
      end: "bottom top",
      onUpdate: (self) => {
        boost = gsap.utils.clamp(-5, 5, self.getVelocity() / 700);
      },
    });
    const tick = (_t: number, deltaMs: number) => {
      const w = group.offsetWidth;
      if (!w) return;
      boost *= 0.93;
      x -= SPEED * (1 + boost) * (Math.min(deltaMs, 50) / 1000);
      x = ((x % w) - w) % w;
      gsap.set(el, { x });
    };
    gsap.ticker.add(tick);
    return () => {
      gsap.ticker.remove(tick);
      st.kill();
    };
  });

  return (
    <div className="marquee" aria-hidden>
      <div className="marquee__track" ref={track}>
        {Array.from({ length: COPIES }, (_, g) => (
          <div className="marquee__group" key={g}>
            {marquee.map((m, i) => (
              <span className={`marquee__item ${i % 2 ? "is-serif" : ""}`} key={m}>
                {m}
                <img src="/brand/leaves.png" alt="" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
