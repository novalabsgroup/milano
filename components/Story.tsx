"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { story } from "@/data/site";

const de = (v: number, decimals: number) => v.toLocaleString("de-DE", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });

export default function Story() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      // The photo opens from a narrow window to full width as it scrolls in.
      gsap.fromTo(
        ".story__photo",
        { clipPath: "inset(12% 18% 12% 18% round 28px)" },
        { clipPath: "inset(0% 0% 0% 0% round 0px)", ease: "none", scrollTrigger: { trigger: ".story__photo", start: "top 90%", end: "top 15%", scrub: true } },
      );
      gsap.fromTo(".story__photo img", { scale: 1.25, yPercent: -6 }, { scale: 1, yPercent: 6, ease: "none", scrollTrigger: { trigger: ".story__photo", start: "top bottom", end: "bottom top", scrub: true } });

      gsap.from(".story__text > *", { y: 40, opacity: 0, duration: 1, stagger: 0.1, ease: "power3.out", scrollTrigger: { trigger: ".story__text", start: "top 80%" } });

      gsap.utils.toArray<HTMLElement>(".stat b").forEach((b) => {
        const to = Number(b.dataset.value);
        const decimals = Number(b.dataset.decimals);
        const o = { v: 0 };
        gsap.to(o, {
          v: to,
          duration: 2,
          ease: "power3.out",
          scrollTrigger: { trigger: b, start: "top 90%" },
          onUpdate: () => (b.textContent = de(o.v, decimals)),
        });
      });
    },
    { scope: root },
  );

  return (
    <section className="story" id="ueber-uns" ref={root}>
      <div className="story__photo">
        <img src="/img/interior.webp" alt="Der renovierte Gastraum des Milano Heidhof am Abend" loading="lazy" />
        <span className="story__caption">Der neue Heidhof</span>
      </div>

      <div className="container story__grid">
        <div className="story__text">
          <p className="eyebrow">
            <span className="eyebrow__rule" />
            {story.kicker}
          </p>
          <h2 className="h2">{story.title}</h2>
          <p className="story__lead">{story.lead}</p>
          {story.paragraphs.map((p) => (
            <p key={p}>{p}</p>
          ))}
          <p className="story__sign">{story.sign}</p>
        </div>

        <div className="stats">
          {story.stats.map((s) => (
            <div className="stat" key={s.label}>
              <div>
                <b data-value={s.value} data-decimals={s.decimals}>
                  {de(s.value, s.decimals)}
                </b>
                {s.suffix && <span>{s.suffix}</span>}
              </div>
              <small>{s.label}</small>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
