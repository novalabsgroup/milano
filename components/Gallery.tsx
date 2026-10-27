"use client";

import { useEffect, useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { gallery, reviews, site } from "@/data/site";
import { useScrollLock } from "./Providers";
import { Arrow, Close, Instagram, Star } from "./Icons";

/** Real photos from the restaurant, in a drifting strip with a lightbox. */
export function Gallery() {
  const root = useRef<HTMLElement>(null);
  const [open, setOpen] = useState<number | null>(null);
  useScrollLock(open !== null);

  useGSAP(
    () => {
      // Desktop: scrolling down walks the whole strip past, first photo to last. Phones swipe it natively (see CSS).
      const mm = gsap.matchMedia();
      mm.add("(min-width: 768px) and (prefers-reduced-motion: no-preference)", () => {
        const strip = root.current!.querySelector<HTMLElement>(".gallery__strip")!;
        const st = { trigger: root.current, start: "top 85%", end: "bottom 15%", scrub: 0.6, invalidateOnRefresh: true };
        gsap.fromTo(strip, { x: 0 }, { x: () => -Math.max(0, strip.scrollWidth - window.innerWidth), ease: "none", scrollTrigger: st });
        gsap.utils.toArray<HTMLElement>(".gallery__item").forEach((el, i) => {
          gsap.fromTo(el, { yPercent: i % 2 ? 8 : -5 }, { yPercent: i % 2 ? -8 : 5, ease: "none", scrollTrigger: st });
        });
      });
    },
    { scope: root },
  );

  useEffect(() => {
    if (open === null) return;
    const on = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") setOpen((i) => (i === null ? i : (i + 1) % gallery.length));
      if (e.key === "ArrowLeft") setOpen((i) => (i === null ? i : (i - 1 + gallery.length) % gallery.length));
    };
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [open]);

  return (
    <section className="gallery" ref={root}>
      <div className="container gallery__head">
        <div>
          <p className="eyebrow">
            <span className="eyebrow__rule" />
            Aus unserer Küche
          </p>
          <h2 className="h2">
            So sieht&apos;s
            <br />
            <em>bei uns aus.</em>
          </h2>
        </div>
        <a className="btn btn--ghost btn--sm" href={site.social.instagram} target="_blank" rel="noopener">
          <Instagram width={18} height={18} />
          @milanoheidhof
        </a>
      </div>

      <div className="gallery__strip" data-lenis-prevent-touch>
        {gallery.map((g, i) => (
          <button className="gallery__item" key={g.src} onClick={() => setOpen(i)} data-cursor="Ansehen" aria-label={`Foto öffnen: ${g.alt}`}>
            <img src={g.src} alt={g.alt} loading="lazy" />
            <span>{g.alt}</span>
          </button>
        ))}
      </div>

      <div className={`lightbox ${open !== null ? "is-open" : ""}`} onClick={() => setOpen(null)} aria-hidden={open === null}>
        {open !== null && (
          <figure onClick={(e) => e.stopPropagation()}>
            <img src={gallery[open].src} alt={gallery[open].alt} />
            <figcaption>
              <span>{gallery[open].alt}</span>
              <span>
                {open + 1} / {gallery.length}
              </span>
            </figcaption>
            <button className="lightbox__nav lightbox__nav--prev" onClick={() => setOpen((open - 1 + gallery.length) % gallery.length)} aria-label="Vorheriges Foto">
              <Arrow />
            </button>
            <button className="lightbox__nav" onClick={() => setOpen((open + 1) % gallery.length)} aria-label="Nächstes Foto">
              <Arrow />
            </button>
          </figure>
        )}
        <button className="modal__close lightbox__close" onClick={() => setOpen(null)} aria-label="Schließen">
          <Close />
        </button>
      </div>
    </section>
  );
}

function ReviewRow({ items, reverse = false }: { items: typeof reviews; reverse?: boolean }) {
  return (
    <div className={`reviews__row ${reverse ? "is-reverse" : ""}`}>
      {[0, 1].map((copy) => (
        <div className="reviews__group" key={copy} aria-hidden={copy > 0}>
          {items.map((r) => (
            <figure className="review" key={r.name + r.date}>
              <span className="stars">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} width={14} height={14} />
                ))}
              </span>
              <blockquote>„{r.text}“</blockquote>
              <figcaption>
                <b>{r.name}</b>
                <span>{r.date}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      ))}
    </div>
  );
}

export function Reviews() {
  const half = Math.ceil(reviews.length / 2);
  return (
    <section className="reviews paper">
      <div className="container reviews__head">
        <div className="reviews__score">
          <b>4,8</b>
          <div>
            <span className="stars">
              {Array.from({ length: 5 }, (_, i) => (
                <Star key={i} width={18} height={18} />
              ))}
            </span>
            <span>Durchschnitt aus Gäste-Bewertungen für Service, Essen & Getränke</span>
          </div>
        </div>
        <h2 className="h2">
          Was unsere Gäste
          <br />
          <em>über uns sagen.</em>
        </h2>
      </div>
      <div className="reviews__rows">
        <ReviewRow items={reviews.slice(0, half)} />
        <ReviewRow items={reviews.slice(half)} reverse />
      </div>
    </section>
  );
}
