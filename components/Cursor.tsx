"use client";

import { useEffect, useRef } from "react";
import { gsap } from "@/lib/gsap";

/** Gold cursor (mouse only) + magnetic pull on elements marked data-magnetic. Elements with data-cursor show a label. */
export default function Cursor() {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = root.current!;
    document.documentElement.classList.add("has-cursor");
    const dot = el.querySelector(".cursor__dot")!;
    const ring = el.querySelector(".cursor__ring")!;
    const label = el.querySelector(".cursor__label")!;
    const dx = gsap.quickTo(dot, "x", { duration: 0.12, ease: "power3.out" });
    const dy = gsap.quickTo(dot, "y", { duration: 0.12, ease: "power3.out" });
    const rx = gsap.quickTo(ring, "x", { duration: 0.45, ease: "power3.out" });
    const ry = gsap.quickTo(ring, "y", { duration: 0.45, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      el.classList.add("is-active");
      dx(e.clientX);
      dy(e.clientY);
      rx(e.clientX);
      ry(e.clientY);
      const t = e.target as Element;
      const tagged = t.closest?.("[data-cursor]");
      el.classList.toggle("is-label", !!tagged);
      label.textContent = tagged?.getAttribute("data-cursor") ?? "";
      el.classList.toggle("is-hover", !tagged && !!t.closest?.("a, button, [role=button], input, label"));
    };
    const leave = () => el.classList.remove("is-active");
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", leave);

    const magnets = Array.from(document.querySelectorAll<HTMLElement>("[data-magnetic]"));
    const cleanups = magnets.map((m) => {
      const mx = gsap.quickTo(m, "x", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      const my = gsap.quickTo(m, "y", { duration: 0.6, ease: "elastic.out(1, 0.4)" });
      const onMove = (e: PointerEvent) => {
        const r = m.getBoundingClientRect();
        mx((e.clientX - (r.left + r.width / 2)) * 0.25);
        my((e.clientY - (r.top + r.height / 2)) * 0.35);
      };
      const onLeave = () => (mx(0), my(0));
      m.addEventListener("pointermove", onMove);
      m.addEventListener("pointerleave", onLeave);
      return () => {
        m.removeEventListener("pointermove", onMove);
        m.removeEventListener("pointerleave", onLeave);
      };
    });

    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", leave);
      cleanups.forEach((c) => c());
    };
  }, []);

  return (
    <div className="cursor" ref={root} aria-hidden>
      <div className="cursor__ring">
        <span className="cursor__label" />
      </div>
      <div className="cursor__dot" />
    </div>
  );
}
