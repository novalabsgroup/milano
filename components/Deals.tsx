"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { deals, events, site } from "@/data/site";
import { useOpenStatus } from "@/lib/hours";
import { Calendar, Clock } from "./Icons";

export default function Deals() {
  const root = useRef<HTMLElement>(null);
  const status = useOpenStatus();
  const today = status?.day;

  useGSAP(
    () => {
      gsap.utils.toArray<HTMLElement>(".deal, .event").forEach((card) => {
        gsap.from(card, { y: 70, opacity: 0, duration: 1.1, ease: "power3.out", scrollTrigger: { trigger: card, start: "top 88%" } });
        const img = card.querySelector("img");
        if (img) gsap.fromTo(img, { yPercent: -8 }, { yPercent: 8, ease: "none", scrollTrigger: { trigger: card, start: "top bottom", end: "bottom top", scrub: true } });
      });
    },
    { scope: root },
  );

  return (
    <section className="deals paper" id="angebote" ref={root}>
      <div className="container">
        <header className="section-head">
          <p className="eyebrow">
            <span className="eyebrow__rule" />
            Angebote & Events
          </p>
          <h2 className="h2">
            Jede Woche
            <br />
            <em>ein guter Grund.</em>
          </h2>
        </header>

        <div className="deals__grid">
          {deals.map((d) => (
            <article className={`deal ${today === d.day ? "is-today" : ""}`} key={d.title}>
              <div className="deal__img">
                <img src={d.img} alt={d.title} loading="lazy" />
              </div>
              <div className="deal__body">
                <span className="deal__label">
                  {today === d.day && <em>Heute</em>}
                  {d.label}
                </span>
                <h3>{d.title}</h3>
                <p>{d.text}</p>
              </div>
              <div className="deal__price" aria-label={`nur ${d.price} Euro`}>
                <small>nur</small>
                <b>{d.price}</b>
                <span>€</span>
              </div>
            </article>
          ))}
        </div>

        <div className="events">
          {events.map((e) => (
            <article className="event" key={e.title}>
              <div className="event__img">
                <img src={e.img} alt={e.title} loading="lazy" />
              </div>
              <div className="event__body">
                <span className="tag-pill">{e.label}</span>
                <h3>{e.title}</h3>
                <p className="event__sub">{e.sub}</p>
                <p>{e.text}</p>
                <ul>
                  {e.times.map((t) => (
                    <li key={t}>
                      <Clock width={16} height={16} />
                      {t}
                    </li>
                  ))}
                </ul>
                <a className="btn btn--dark btn--sm" href={site.reserveUrl} target="_blank" rel="noopener">
                  <Calendar width={18} height={18} />
                  Platz sichern
                </a>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
