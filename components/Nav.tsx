"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { useOpenStatus } from "@/lib/hours";
import { useCart, useScrollLock, useScrollTo } from "./Providers";
import { CartButton } from "./Cart";
import { Arrow, Bag, Calendar, Close, Phone } from "./Icons";

export const links = [
  { href: "#kuechen", label: "Küchen" },
  { href: "#speisekarte", label: "Speisekarte" },
  { href: "#angebote", label: "Angebote" },
  { href: "#ueber-uns", label: "Über uns" },
  { href: "#besuch", label: "Besuch" },
];

export function StatusPill({ className = "" }: { className?: string }) {
  const s = useOpenStatus();
  return (
    <span className={`status ${s?.open ? "is-open" : ""} ${s ? "" : "is-pending"} ${className}`}>
      <i />
      {s ? (
        <>
          <b>{s.label}</b>
          <span>{s.detail}</span>
        </>
      ) : (
        <b>Öffnungszeiten</b>
      )}
    </span>
  );
}

export default function Nav() {
  const [solid, setSolid] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const scrollTo = useScrollTo();
  const { count, setOpen: setCartOpen, lastAdded } = useCart();
  useScrollLock(open);

  useEffect(() => {
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      setSolid(y > 40);
      // Tuck the bar away while reading down, bring it back on any scroll up.
      setHidden(y > 600 && y > last + 4 ? true : y < last - 4 ? false : (h) => h);
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Bring the bar back whenever something lands in the cart, so the cart button is in view.
  useEffect(() => {
    if (lastAdded) setHidden(false);
  }, [lastAdded]);

  // Sticky bars further down (the menu's category bar) sit under the nav only while it is showing.
  useEffect(() => {
    document.documentElement.dataset.nav = hidden && !open ? "hidden" : "shown";
  }, [hidden, open]);

  const go = (href: string) => (e: React.MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    // Wait a tick when closing the overlay so scrolling is unlocked first.
    setTimeout(() => scrollTo(href), open ? 60 : 0);
  };

  return (
    <>
      <header className={`nav ${solid ? "is-solid" : ""} ${hidden && !open ? "is-hidden" : ""} ${open ? "is-open" : ""}`}>
        <div className="nav__inner">
          <a href="#top" className="nav__logo" onClick={go("#top")} aria-label="Milano Heidhof – nach oben">
            <img src="/brand/logo-light.png" alt="Heidhof Milano" width={1064} height={949} />
          </a>

          <nav className="nav__links" aria-label="Hauptnavigation">
            {links.map((l) => (
              <a key={l.href} href={l.href} onClick={go(l.href)}>
                <span data-text={l.label}>{l.label}</span>
              </a>
            ))}
          </nav>

          <div className="nav__actions">
            <StatusPill className="nav__status" />
            <a className="btn btn--gold btn--sm nav__cta" href={site.reserveUrl} target="_blank" rel="noopener" data-magnetic>
              <Calendar width={18} height={18} />
              Tisch reservieren
            </a>
            <CartButton />
            <button className="burger" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={open ? "Menü schließen" : "Menü öffnen"}>
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      <div className={`overlay ${open ? "is-open" : ""}`} aria-hidden={!open}>
        <img className="overlay__leaves" src="/brand/leaves.png" alt="" />
        <nav className="overlay__links" aria-label="Mobile Navigation">
          {links.map((l, i) => (
            <a key={l.href} href={l.href} onClick={go(l.href)} style={{ transitionDelay: open ? `${0.12 + i * 0.05}s` : "0s" }} tabIndex={open ? 0 : -1}>
              <small>0{i + 1}</small>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="overlay__foot">
          <StatusPill />
          <a href={`tel:${site.phoneTel}`} tabIndex={open ? 0 : -1}>
            <Phone width={18} height={18} /> {site.phoneDisplay}
          </a>
          <span>
            {site.street}, {site.city}
          </span>
        </div>
        <button className="overlay__close" onClick={() => setOpen(false)} aria-label="Menü schließen" tabIndex={open ? 0 : -1}>
          <Close />
        </button>
      </div>

      {/* Phones: the three things people come for, always one tap away. */}
      <div className={`dock ${solid ? "is-on" : ""}`}>
        <a href={`tel:${site.phoneTel}`}>
          <Phone width={20} height={20} />
          Anrufen
        </a>
        <a href={site.reserveUrl} target="_blank" rel="noopener" className="dock__main">
          <Calendar width={20} height={20} />
          Reservieren
        </a>
        <button onClick={() => setCartOpen(true)} data-cart-dock>
          <span className="dock__bag">
            <Bag width={20} height={20} />
            {count > 0 && <i>{count}</i>}
          </span>
          Warenkorb
        </button>
      </div>
    </>
  );
}

export function ArrowLink({ children, ...p }: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a className="arrow-link" {...p}>
      <span>{children}</span>
      <Arrow width={18} height={18} />
    </a>
  );
}
