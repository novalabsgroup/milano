"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { hero, site } from "@/data/site";
import { findItem, euro } from "@/data/menu";
import { READY_EVENT } from "./Preloader";
import { StatusPill } from "./Nav";
import { useCart, useScrollTo } from "./Providers";
import { ArrowDown, Bag, Calendar, Plus, Star } from "./Icons";

/**
 * Ingredients that burst out of the pizza. `a` is the angle around the pizza (0 = right, clockwise),
 * `r` the distance and `s` the size, both as a fraction of the pizza's diameter.
 */
const parts = [
  { img: "oregano", a: -90, r: 0.9, s: 0.34, rot: 20, label: ["Oregano", "Mediterran & aromatisch"] },
  { img: "tomato", a: -50, r: 0.95, s: 0.34, rot: -15, label: ["Cherry-Tomaten", "Sonnengereift"] },
  { img: "scampi", a: -12, r: 1.02, s: 0.56, rot: 120, label: ["Scampi", "Frisch gegrillt"] },
  { img: "oil", a: 26, r: 0.96, s: 0.38, rot: 0, label: ["Olivenöl", "Extra vergine"] },
  { img: "sauce", a: 62, r: 0.92, s: 0.36, rot: 30, label: ["Tomatensugo", "Hausgemacht"] },
  { img: "mozzarella", a: 98, r: 0.88, s: 0.34, rot: -10, label: ["Mozzarella", "Cremig geschmolzen"] },
  { img: "tomato", a: 134, r: 0.94, s: 0.24, rot: 60 },
  { img: "rucola", a: 168, r: 1.02, s: 0.46, rot: -30, label: ["Rucola", "Frisch & pfeffrig"] },
  { img: "scampi", a: -158, r: 1.0, s: 0.5, rot: -40 },
  { img: "scampi", a: -124, r: 0.92, s: 0.42, rot: 200 },
];

const steps = [
  { n: "01", title: "Eine Pizza, ganz ehrlich zerlegt.", text: "Jede Zutat, die bei uns auf den 30-cm-Teig kommt." },
  { n: "02", title: "Frisch. Hausgemacht. Ohne Abkürzung.", text: "Sugo aus unserer Küche, gegrillte Scampi, Rucola und Mozzarella." },
  { n: "03", title: "…und alles wieder zusammen.", text: "Direkt aus dem Ofen auf euren Tisch." },
];

const pizza = findItem("signatures-pizza-scampi")!;

export default function Hero() {
  const root = useRef<HTMLElement>(null);
  const addBtn = useRef<HTMLButtonElement>(null);
  const scrollTo = useScrollTo();
  const { add } = useCart();

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const q = gsap.utils.selector(root);

      // Intro once the preloader has gone.
      gsap.set(q(".hero__line > span"), { yPercent: 115 });
      gsap.set(q(".hero__eyebrow, .hero__lead, .hero__ctas > *, .hero__bar > *"), { opacity: 0, y: 24 });
      gsap.set(q(".dish"), { opacity: 0, scale: 0.6, rotate: -60, y: -80 });
      const intro = () =>
        gsap
          .timeline({ defaults: { ease: "expo.out" } })
          .to(q(".hero__eyebrow"), { opacity: 1, y: 0, duration: 1 }, 0.2)
          .to(q(".hero__line > span"), { yPercent: 0, duration: 1.4, stagger: 0.12 }, 0.25)
          .to(q(".dish"), { opacity: 1, scale: 1, rotate: 0, y: 0, duration: 2, ease: "power4.out" }, 0.3)
          .to(q(".hero__lead"), { opacity: 1, y: 0, duration: 1 }, 0.7)
          .to(q(".hero__ctas > *"), { opacity: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.8)
          .to(q(".hero__bar > *"), { opacity: 1, y: 0, duration: 0.9, stagger: 0.06 }, 1);
      window.addEventListener(READY_EVENT, intro, { once: true });

      // The pizza turns slowly the whole time.
      const spin = gsap.to(q(".dish__spin"), { rotate: 360, duration: 70, repeat: -1, ease: "none" });

      if (reduce) return () => window.removeEventListener(READY_EVENT, intro);

      const mm = gsap.matchMedia();
      mm.add({ desktop: "(min-width: 900px)", mobile: "(max-width: 899px)" }, (ctx) => {
        const desktop = ctx.conditions!.desktop;
        const stage = q(".hero__stage")[0] as HTMLElement;
        const D = () => stage.offsetWidth; // pizza diameter in px
        const ings = q(".ing");
        const labels = q(".ing__label");

        // Only the photo turns; the label next to it stays upright.
        const photos = q(".ing > img");
        gsap.set(ings, { x: 0, y: 0, scale: 0.2, opacity: 0 });
        gsap.set(labels, { opacity: 0, x: (i: number) => (labels[i].classList.contains("is-left") ? 20 : -20) });
        gsap.set(q(".hero__step"), { opacity: 0, y: 30 });
        gsap.set(q(".hero__finale"), { opacity: 0, y: 30, pointerEvents: "none" });

        // Where the stage travels to: from beside the copy to the centre of the screen.
        const toCenter = () => {
          const r = stage.getBoundingClientRect();
          const scrolled = window.scrollY - (root.current!.getBoundingClientRect().top + window.scrollY);
          return { x: window.innerWidth / 2 - (r.left + r.width / 2), y: window.innerHeight * 0.47 - (r.top + scrolled + r.height / 2) };
        };

        const tl = gsap.timeline({
          defaults: { ease: "power2.inOut" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: () => `+=${window.innerHeight * (desktop ? 3 : 2.6)}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
          },
        });

        tl.to(q(".hero__content"), { opacity: 0, y: -60, duration: 0.6 }, 0)
          .to(q(".hero__bar"), { opacity: 0, duration: 0.4 }, 0)
          .to(stage, { x: () => toCenter().x, y: () => toCenter().y, scale: desktop ? 0.66 : 0.52, duration: 1 }, 0)
          .to(q(".hero__glow"), { opacity: 1, scale: 1.2, duration: 1 }, 0)
          .to(q(".dish__full"), { opacity: 0, duration: 0.5 }, 0.7)
          .to(q(".dish__board"), { opacity: 0.35, duration: 0.5 }, 0.7)
          .to(
            ings,
            {
              opacity: 1,
              scale: 1,
              x: (i: number) => Math.cos((parts[i].a * Math.PI) / 180) * parts[i].r * D(),
              y: (i: number) => Math.sin((parts[i].a * Math.PI) / 180) * parts[i].r * D(),
              duration: 1.1,
              stagger: 0.04,
              ease: "power3.out",
            },
            0.75,
          )
          .fromTo(photos, { rotate: 0 }, { rotate: (i: number) => parts[i].rot, duration: 1.1, stagger: 0.04, ease: "power3.out" }, 0.75)
          .to(q(".hero__step--0"), { opacity: 1, y: 0, duration: 0.4 }, 1.0)
          .to(labels, { opacity: 1, x: 0, duration: 0.5, stagger: 0.05 }, 1.5)
          // Hold: everything drifts a little further apart.
          .to(ings, { x: "*=1.06", y: "*=1.06", duration: 1.2, ease: "none" }, 2.1)
          .to(q(".hero__step--0"), { opacity: 0, y: -30, duration: 0.4 }, 2.2)
          .to(q(".hero__step--1"), { opacity: 1, y: 0, duration: 0.4 }, 2.4)
          // Back together.
          .to(labels, { opacity: 0, duration: 0.3 }, 3.3)
          .to(q(".hero__step--1"), { opacity: 0, y: -30, duration: 0.4 }, 3.3)
          .to(q(".hero__step--2"), { opacity: 1, y: 0, duration: 0.4 }, 3.6)
          .to(ings, { x: 0, y: 0, scale: 0.3, opacity: 0, duration: 0.9, stagger: 0.03, ease: "power3.in" }, 3.4)
          .to(photos, { rotate: 0, duration: 0.9, stagger: 0.03, ease: "power3.in" }, 3.4)
          .to(q(".dish__full"), { opacity: 1, duration: 0.4 }, 4.1)
          .to(q(".dish__board"), { opacity: 1, duration: 0.4 }, 4.1)
          .to(stage, { scale: desktop ? 0.74 : 0.62, duration: 0.6, ease: "back.out(1.6)" }, 4.1)
          .to(q(".hero__step--2"), { opacity: 0, y: -30, duration: 0.3 }, 4.6)
          .to(q(".hero__finale"), { opacity: 1, y: 0, pointerEvents: "auto", duration: 0.5 }, 4.7)
          .to({}, { duration: 0.5 });
      });

      return () => {
        window.removeEventListener(READY_EVENT, intro);
        spin.kill();
      };
    },
    { scope: root },
  );

  return (
    <section className="hero" id="top" ref={root}>
      <div className="hero__bg">
        <img src="/pizza/marble.webp" alt="" />
      </div>
      <div className="hero__glow" />

      <div className="hero__content container">
        <p className="hero__eyebrow eyebrow">
          <span className="eyebrow__rule" />
          {hero.eyebrow}
        </p>
        <h1 className="hero__title">
          <span className="hero__line">
            <span>{hero.titleTop}</span>
          </span>
          <span className="hero__line hero__line--serif">
            <span>
              {hero.titleAccent}
              <img className="hero__leaves" src="/brand/leaves.png" alt="" />
            </span>
          </span>
        </h1>
        <p className="hero__lead">{hero.lead}</p>
        <div className="hero__ctas">
          <a className="btn btn--gold" href={site.reserveUrl} target="_blank" rel="noopener" data-magnetic>
            <Calendar width={20} height={20} />
            Tisch reservieren
          </a>
          <a
            className="btn btn--ghost"
            href="#speisekarte"
            onClick={(e) => {
              e.preventDefault();
              scrollTo("#speisekarte");
            }}
            data-magnetic
          >
            <Bag width={20} height={20} />
            Jetzt bestellen
          </a>
        </div>
      </div>

      <div className="hero__stage" aria-hidden>
        <div className="dish">
          <img className="dish__board" src="/pizza/board.webp" alt="" />
          <div className="dish__spin">
            <img className="dish__base" src="/pizza/base.webp" alt="" />
            <img className="dish__full" src="/pizza/full.webp" alt="" />
          </div>
        </div>
        {parts.map((p, i) => (
          <div className="ing" key={i} style={{ width: `${p.s * 100}%`, marginLeft: `${-p.s * 50}%`, marginTop: `${-p.s * 50}%` }}>
            <img src={`/pizza/${p.img}.webp`} alt="" />
            {p.label && (
              <span className={`ing__label ${Math.abs(p.a) > 90 ? "is-left" : ""}`}>
                <b>{p.label[0]}</b>
                <small>{p.label[1]}</small>
              </span>
            )}
          </div>
        ))}
      </div>

      <div className="hero__steps" aria-hidden>
        {steps.map((s, i) => (
          <div className={`hero__step hero__step--${i}`} key={s.n}>
            <span>{s.n}</span>
            <b>{s.title}</b>
            <p>{s.text}</p>
          </div>
        ))}
      </div>

      <div className="hero__finale">
        <span className="hero__finale-kicker">Signature</span>
        <b>{pizza.name}</b>
        <span className="hero__finale-price">{euro(pizza.price!)} €</span>
        <button ref={addBtn} className="btn btn--gold btn--sm" onClick={() => add(pizza, undefined, 1, root.current?.querySelector(".dish") as HTMLElement)}>
          <Plus width={18} height={18} />
          In den Warenkorb
        </button>
      </div>

      <div className="hero__bar container">
        <a className="hero__rating" href={site.social.tripadvisor} target="_blank" rel="noopener">
          <span className="stars">
            {Array.from({ length: 5 }, (_, i) => (
              <Star key={i} width={14} height={14} />
            ))}
          </span>
          <b>4,8</b> / 5 Gäste-Bewertung
        </a>
        <StatusPill />
        <span className="hero__addr">
          {site.street} · {site.city}
        </span>
        <button className="hero__scroll" onClick={() => scrollTo("#kuechen")} aria-label="Nach unten scrollen">
          <ArrowDown width={18} height={18} />
        </button>
      </div>
    </section>
  );
}
