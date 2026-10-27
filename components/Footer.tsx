"use client";

import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { imprint, site } from "@/data/site";
import { links } from "./Nav";
import { useScrollLock, useScrollTo } from "./Providers";
import { Bag, Calendar, Close, Facebook, Instagram, Tripadvisor } from "./Icons";

type Doc = "impressum" | "datenschutz" | null;

export default function Footer() {
  const root = useRef<HTMLElement>(null);
  const [doc, setDoc] = useState<Doc>(null);
  const scrollTo = useScrollTo();
  useScrollLock(doc !== null);

  useGSAP(
    () => {
      gsap.from(".outro__title span > span", { yPercent: 110, duration: 1.3, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: ".outro", start: "top 75%" } });
      gsap.fromTo(".outro__leaves", { rotate: -20, scale: 0.8, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, ease: "none", scrollTrigger: { trigger: ".outro", start: "top bottom", end: "center center", scrub: true } });
    },
    { scope: root },
  );

  return (
    <footer className="footer" ref={root}>
      <div className="outro">
        <img className="outro__leaves" src="/brand/leaves.png" alt="" />
        <div className="container">
          <h2 className="outro__title">
            <span>
              <span>Bis gleich</span>
            </span>
            <span>
              <span>
                <em>am Tisch.</em>
              </span>
            </span>
          </h2>
          <div className="outro__ctas">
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
      </div>

      <div className="container footer__grid">
        <div className="footer__brand">
          <img src="/brand/logo-light.png" alt="Heidhof Milano" width={1064} height={949} />
          <p>Italienisch · Deutsch · Griechisch · Indisch. Seit vielen Jahren in Herzogenrath.</p>
        </div>
        <div>
          <h4>Entdecken</h4>
          {links.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={(e) => {
                e.preventDefault();
                scrollTo(l.href);
              }}
            >
              {l.label}
            </a>
          ))}
        </div>
        <div>
          <h4>Kontakt</h4>
          <span>{site.street}</span>
          <span>{site.city}</span>
          <a href={`tel:${site.phoneTel}`}>{site.phoneDisplay}</a>
          <a href={`mailto:${site.email}`}>{site.email}</a>
        </div>
        <div>
          <h4>Folgt uns</h4>
          <div className="footer__social">
            <a href={site.social.instagram} target="_blank" rel="noopener" aria-label="Instagram">
              <Instagram />
            </a>
            <a href={site.social.facebook} target="_blank" rel="noopener" aria-label="Facebook">
              <Facebook />
            </a>
            <a href={site.social.tripadvisor} target="_blank" rel="noopener" aria-label="Tripadvisor">
              <Tripadvisor />
            </a>
          </div>
        </div>
      </div>

      <div className="container footer__base">
        <span>© {new Date().getFullYear()} {site.legalName}</span>
        <div>
          <button onClick={() => setDoc("impressum")}>Impressum</button>
          <button onClick={() => setDoc("datenschutz")}>Datenschutz</button>
        </div>
        <a className="credit" href={site.credit.url} target="_blank" rel="noopener">
          Design & Entwicklung <b>{site.credit.name}</b>
        </a>
      </div>

      <div className={`modal ${doc ? "is-open" : ""}`} aria-hidden={!doc} onClick={() => setDoc(null)}>
        <div className="modal__panel" role="dialog" aria-label={doc === "impressum" ? "Impressum" : "Datenschutz"} onClick={(e) => e.stopPropagation()} data-lenis-prevent>
          <button className="modal__close" onClick={() => setDoc(null)} aria-label="Schließen">
            <Close />
          </button>
          {doc === "impressum" && (
            <>
              <h3>Impressum</h3>
              <p className="muted">Angaben gemäß § 5 DDG</p>
              {imprint.lines.map((l) => (
                <p key={l}>{l}</p>
              ))}
            </>
          )}
          {doc === "datenschutz" && (
            <>
              <h3>Datenschutz</h3>
              <p>
                Diese Website setzt keine Tracking- oder Marketing-Cookies. Schriftarten werden lokal ausgeliefert. Die Google-Karte wird erst geladen, wenn ihr sie aktiv anklickt.
              </p>
              <p>
                Für Reservierungen und Online-Bestellungen leiten wir euch zu unseren Partnern weiter (DISH Reservation und DISH Order), deren eigene Datenschutzhinweise gelten.
              </p>
              <p>
                Verantwortlich: {site.legalName}, {site.street}, {site.city}, {site.email}
              </p>
            </>
          )}
        </div>
      </div>
    </footer>
  );
}
