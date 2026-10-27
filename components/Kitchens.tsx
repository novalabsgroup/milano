"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { kitchens } from "@/data/site";
import { euro } from "@/data/menu";
import { useScrollTo } from "./Providers";
import { Arrow } from "./Icons";

export const MENU_CATEGORY_EVENT = "heidhof:menu-category";

/** Four cuisines. On desktop the section pins and the panels slide sideways with the scroll. */
export default function Kitchens() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(min-width: 1024px) and (prefers-reduced-motion: no-preference)", () => {
        const el = track.current!;
        const distance = () => el.scrollWidth - window.innerWidth;
        const tween = gsap.to(el, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: ".kitchens__pin",
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 0.8,
            invalidateOnRefresh: true,
          },
        });
        gsap.to(".kitchens__progress i", { scaleX: 1, ease: "none", scrollTrigger: { trigger: ".kitchens__pin", start: "top top", end: () => `+=${distance()}`, scrub: true } });
        // Each photo slides against the track for a sense of depth.
        gsap.utils.toArray<HTMLElement>(".kpanel__img img").forEach((img) => {
          gsap.fromTo(img, { xPercent: -10 }, { xPercent: 10, ease: "none", scrollTrigger: { trigger: img.closest(".kpanel"), containerAnimation: tween, start: "left right", end: "right left", scrub: true } });
        });
      });
      mm.add("(max-width: 1023px)", () => {
        gsap.utils.toArray<HTMLElement>(".kpanel").forEach((p) => {
          gsap.from(p, { y: 60, opacity: 0, duration: 1, ease: "power3.out", scrollTrigger: { trigger: p, start: "top 85%" } });
        });
      });
    },
    { scope: root },
  );

  const openCategory = (id: string) => {
    window.dispatchEvent(new CustomEvent(MENU_CATEGORY_EVENT, { detail: id }));
    scrollTo("#speisekarte");
  };

  return (
    <section className="kitchens" id="kuechen" ref={root}>
      <div className="kitchens__pin">
        <div className="kitchens__track" ref={track}>
          <div className="kitchens__intro">
            <p className="eyebrow">
              <span className="eyebrow__rule" />
              Unsere Küchen
            </p>
            <h2 className="h2">
              Eine Karte,
              <br />
              <em>vier Heimaten.</em>
            </h2>
            <p className="kitchens__lead">
              Deutsch, italienisch, griechisch und indisch – jede Küche mit eigenem Handwerk und eigenen Rezepten, alle mit derselben Herzlichkeit serviert.
            </p>
            <span className="kitchens__hint">
              Scrollen <Arrow width={16} height={16} />
            </span>
          </div>

          {kitchens.map((k) => (
            <article className="kpanel" key={k.n}>
              <div className="kpanel__img" data-cursor="Zur Karte" onClick={() => openCategory(k.category)}>
                <img src={k.img} alt={k.title} loading="lazy" />
                <span className="kpanel__n">{k.n}</span>
              </div>
              <div className="kpanel__body">
                <span className="kpanel__land">{k.land}</span>
                <h3>{k.title}</h3>
                <p>{k.text}</p>
                <ul>
                  {k.dishes.map(([name, price]) => (
                    <li key={name}>
                      <span>{name}</span>
                      <i />
                      <b>{euro(price)}</b>
                    </li>
                  ))}
                </ul>
                <button className="arrow-link" onClick={() => openCategory(k.category)}>
                  <span>Zur {k.title.toLowerCase().replace(/sch$/, "schen")} Karte</span>
                  <Arrow width={18} height={18} />
                </button>
              </div>
            </article>
          ))}
        </div>
        <div className="kitchens__progress" aria-hidden>
          <i />
        </div>
      </div>
    </section>
  );
}
