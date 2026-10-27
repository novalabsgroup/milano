"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { delivery, services, site } from "@/data/site";
import { euro } from "@/data/menu";
import { Bag, Mail, Phone, ServiceIcon } from "./Icons";
import { useScrollTo } from "./Providers";

export default function Services() {
  const root = useRef<HTMLElement>(null);
  const scrollTo = useScrollTo();

  useGSAP(
    () => {
      gsap.from(".service", { y: 40, opacity: 0, duration: 0.9, stagger: 0.07, ease: "power3.out", scrollTrigger: { trigger: ".services__grid", start: "top 85%" } });
      gsap.from(".feier, .lieferung", { y: 60, opacity: 0, duration: 1.1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".services__cards", start: "top 85%" } });
    },
    { scope: root },
  );

  const mailFeier = `mailto:${site.email}?subject=${encodeURIComponent("Anfrage Feier / Event im Milano Heidhof")}`;

  return (
    <section className="services" ref={root}>
      <div className="container">
        <header className="section-head section-head--split">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__rule" />
              Service
            </p>
            <h2 className="h2">
              Mehr als
              <br />
              <em>ein Abendessen.</em>
            </h2>
          </div>
          <p className="section-head__text">Ob gemütlich auf der beheizten Terrasse, zur großen Familienfeier oder bequem zu Hause: Wir kümmern uns um den Rest.</p>
        </header>

        <div className="services__grid">
          {services.map((s) => (
            <div className="service" key={s.title}>
              <ServiceIcon name={s.icon} />
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>

        <div className="services__cards">
          <article className="feier">
            <img src="/img/terrace.webp" alt="Die beheizte Terrasse am Abend" loading="lazy" />
            <div className="feier__body">
              <span className="tag-pill tag-pill--light">Feiern & Events</span>
              <h3>Euer Anlass, unser Heidhof.</h3>
              <p>Geburtstag, Firmenessen, Hochzeitsempfang oder Catering – erzählt uns von eurer Idee, wir stellen das passende Menü zusammen.</p>
              <div className="feier__ctas">
                <a className="btn btn--gold btn--sm" href={mailFeier}>
                  <Mail width={18} height={18} />
                  Feier anfragen
                </a>
                <a className="text-link" href={`tel:${site.phoneTel}`}>
                  <Phone width={18} height={18} />
                  {site.phoneDisplay}
                </a>
              </div>
            </div>
          </article>

          <article className="lieferung">
            <span className="tag-pill">Lieferservice</span>
            <h3>Heidhof für zu Hause.</h3>
            <p>Online bestellen, liefern lassen oder selbst abholen. Im Online-Shop warten jeden Monat wechselnde Angebote.</p>
            <table>
              <thead>
                <tr>
                  <th>Liefergebiet</th>
                  <th>Anfahrt</th>
                  <th>Mindestwert</th>
                </tr>
              </thead>
              <tbody>
                {delivery.map((d) => (
                  <tr key={d.area}>
                    <td>{d.area}</td>
                    <td>{euro(d.fee)} €</td>
                    <td>{euro(d.min)} €</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <a
              className="btn btn--dark btn--sm"
              href="#speisekarte"
              onClick={(e) => {
                e.preventDefault();
                scrollTo("#speisekarte");
              }}
            >
              <Bag width={18} height={18} />
              Jetzt bestellen
            </a>
          </article>
        </div>
      </div>
    </section>
  );
}
