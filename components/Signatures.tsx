"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { signatures } from "@/data/site";
import { allItems, euro } from "@/data/menu";
import { useCart } from "./Providers";

/** Signature dishes as a large editorial list. On desktop a photo follows the pointer over the hovered row. */
export default function Signatures() {
  const root = useRef<HTMLElement>(null);
  const float = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const { view } = useCart();

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".sig__row").forEach((row) => {
        gsap.from(row, { y: 50, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: row, start: "top 90%" } });
      });
      if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
      const el = float.current!;
      const fx = gsap.quickTo(el, "x", { duration: 0.6, ease: "power3.out" });
      const fy = gsap.quickTo(el, "y", { duration: 0.6, ease: "power3.out" });
      const rot = gsap.quickTo(el, "rotate", { duration: 0.8, ease: "power3.out" });
      let lastX = 0;
      const move = (e: PointerEvent) => {
        const r = root.current!.getBoundingClientRect();
        fx(e.clientX - r.left);
        fy(e.clientY - r.top);
        rot(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6));
        lastX = e.clientX;
      };
      const list = root.current!.querySelector(".sig__list")!;
      list.addEventListener("pointermove", move as EventListener);
      return () => list.removeEventListener("pointermove", move as EventListener);
    },
    { scope: root },
  );

  return (
    <section className="sig" ref={root}>
      <div className="container">
        <header className="sig__head">
          <p className="eyebrow">
            <span className="eyebrow__rule" />
            Signatures
          </p>
          <h2 className="h2">
            Heiß begehrt.
            <br />
            <em>Hausgemacht.</em>
          </h2>
        </header>

        <ol className="sig__list" onPointerLeave={() => setActive(null)}>
          {signatures.map((s, i) => (
            <li className={`sig__row ${active === i ? "is-active" : ""} ${active !== null && active !== i ? "is-dim" : ""}`} key={s.name} onPointerEnter={() => setActive(i)} onClick={() => view(allItems.find((it) => it.name === s.name) ?? null)} data-cursor="Bestellen">
              <span className="sig__n">0{i + 1}</span>
              <img className="sig__thumb" src={s.img} alt="" loading="lazy" />
              <div className="sig__text">
                <h3>{s.name}</h3>
                <p>{s.desc}</p>
              </div>
              <b className="sig__price">{s.price ? `${euro(s.price)} €` : "Dessert-Tipp"}</b>
            </li>
          ))}
        </ol>
      </div>

      <div className={`sig__float ${active !== null ? "is-on" : ""}`} ref={float} aria-hidden>
        {signatures.map((s, i) => (
          <img key={s.name} src={s.img} alt="" className={active === i ? "is-on" : ""} loading="lazy" />
        ))}
      </div>
    </section>
  );
}
