"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { hours, payments, site } from "@/data/site";
import { fmtTime, useOpenStatus } from "@/lib/hours";
import { StatusPill } from "./Nav";
import { Arrow, Calendar, Mail, Phone, Pin } from "./Icons";

// Monday first, the way German menus list the week.
const order = [1, 2, 3, 4, 5, 6, 0];

export default function Visit() {
  const root = useRef<HTMLElement>(null);
  const status = useOpenStatus();
  const [map, setMap] = useState(false);

  useGSAP(
    () => {
      gsap.from(".visit__card", { y: 60, opacity: 0, duration: 1, stagger: 0.12, ease: "power3.out", scrollTrigger: { trigger: ".visit__grid", start: "top 85%" } });
    },
    { scope: root },
  );

  return (
    <section className="visit" id="besuch" ref={root}>
      <div className="container">
        <header className="section-head section-head--split">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__rule" />
              Besucht uns
            </p>
            <h2 className="h2">
              Wir halten
              <br />
              <em>euch einen Platz frei.</em>
            </h2>
          </div>
          <StatusPill className="status--lg" />
        </header>

        <div className="visit__grid">
          <div className="visit__card hours">
            <h3>Öffnungszeiten</h3>
            <ul>
              {order.map((d) => {
                const h = hours[d];
                return (
                  <li key={d} className={status?.day === d ? "is-today" : ""}>
                    <span>
                      {h.day}
                      {status?.day === d && <em>Heute</em>}
                    </span>
                    <b>{h.slots.length ? h.slots.map(([a, b]) => <span key={a}>{`${fmtTime(a)} – ${fmtTime(b)}`}</span>) : "Ruhetag"}</b>
                  </li>
                );
              })}
            </ul>
            <p className="hours__note">Küche & Lieferung zu den Öffnungszeiten. An Feiertagen können die Zeiten abweichen.</p>
          </div>

          <div className="visit__card contact">
            <h3>Kontakt</h3>
            <a href={site.mapsUrl} target="_blank" rel="noopener">
              <Pin />
              <span>
                {site.street}
                <br />
                {site.city}
              </span>
            </a>
            <a href={`tel:${site.phoneTel}`}>
              <Phone />
              <span>{site.phoneDisplay}</span>
            </a>
            <a href={`mailto:${site.email}`}>
              <Mail />
              <span>{site.email}</span>
            </a>
            <div className="contact__pay">
              <small>Bezahlen mit</small>
              <div>
                {payments.map((p) => (
                  <span key={p}>{p}</span>
                ))}
              </div>
            </div>
            <a className="btn btn--gold btn--sm" href={site.reserveUrl} target="_blank" rel="noopener" data-magnetic>
              <Calendar width={18} height={18} />
              Tisch reservieren
            </a>
          </div>

          <div className="visit__card map">
            {map ? (
              <iframe src={site.mapsEmbed} title="Karte: Milano Heidhof, Bierstraße 62, Herzogenrath" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
            ) : (
              <div className="map__gate">
                <img src="/img/terrace.webp" alt="" loading="lazy" />
                <div>
                  <Pin width={30} height={30} />
                  <b>Bierstraße 62, Herzogenrath</b>
                  <p>Beim Laden der Karte werden Daten an Google übertragen.</p>
                  <div className="map__btns">
                    <button className="btn btn--light btn--sm" onClick={() => setMap(true)}>
                      Karte laden
                    </button>
                    <a className="text-link" href={site.mapsUrl} target="_blank" rel="noopener">
                      Route planen <Arrow width={16} height={16} />
                    </a>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
