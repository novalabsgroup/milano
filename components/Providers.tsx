"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { findItem, type Item } from "@/data/menu";

/* ───────── Smooth scroll ───────── */

const LenisContext = createContext<React.RefObject<Lenis | null>>({ current: null });

export function useLenis() {
  return useContext(LenisContext);
}

/** Smooth-scrolls to a selector or y offset; falls back to native scrolling before Lenis starts. */
export function useScrollTo() {
  const lenis = useContext(LenisContext);
  return useCallback(
    (target: string | number, offset = -70) => {
      if (lenis.current) lenis.current.scrollTo(target, { duration: 1.5, offset });
      else if (typeof target === "string") document.querySelector(target)?.scrollIntoView({ behavior: "smooth" });
    },
    [lenis],
  );
}

/** Locks page scroll while a modal or overlay is open. */
export function useScrollLock(locked: boolean) {
  const lenis = useLenis();
  useEffect(() => {
    if (!locked) return;
    lenis.current?.stop();
    document.documentElement.classList.add("is-locked");
    return () => {
      lenis.current?.start();
      document.documentElement.classList.remove("is-locked");
    };
  }, [locked, lenis]);
}

/* ───────── Cart ───────── */

export type CartLine = {
  key: string;
  id: string;
  variant?: string;
  choices: Record<string, string>;
  qty: number;
  /** Price of one piece including the chosen variant and paid extras. */
  unit: number;
};

export type Selection = { variant?: string; choices: Record<string, string> };

/** Unit price for an item with a given variant and choices. */
export function unitPrice(item: Item, sel: Selection) {
  const base = item.variants?.find((v) => v.label === sel.variant)?.price ?? item.price ?? 0;
  const extras = (item.options ?? []).reduce((sum, o) => sum + (o.choices.find((c) => c.label === sel.choices[o.label])?.add ?? 0), 0);
  return Math.round((base + extras) * 100) / 100;
}

/** The default selection: first variant, first choice of every option. */
export function defaultSelection(item: Item): Selection {
  return {
    variant: item.variants?.[0]?.label,
    choices: Object.fromEntries((item.options ?? []).map((o) => [o.label, o.choices[0].label])),
  };
}

/** Human-readable line details, e.g. "0,25 l · Penne · Mit Käse überbacken". "Ohne" choices are left out. */
export function lineDetails(l: Pick<CartLine, "variant" | "choices">) {
  return [l.variant, ...Object.values(l.choices).filter((v) => v !== "Ohne")].filter(Boolean).join(" · ");
}

type CartState = {
  lines: CartLine[];
  count: number;
  subtotal: number;
  open: boolean;
  setOpen: (v: boolean) => void;
  add: (item: Item, sel?: Selection, qty?: number, from?: HTMLElement | null) => void;
  setQty: (key: string, qty: number) => void;
  clear: () => void;
  /** Item currently shown in the product dialog. */
  viewing: Item | null;
  view: (item: Item | null) => void;
  lastAdded: { id: string; at: number } | null;
};

const CartContext = createContext<CartState | null>(null);
const CART_KEY = "heidhof:cart";

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart outside Providers");
  return ctx;
}

/** A small copy of the product photo flies into the cart button. */
function flyToCart(from: HTMLElement, src: string) {
  const target = document.querySelector<HTMLElement>("[data-cart-target]:not([hidden])");
  const visible = target && target.getBoundingClientRect().width > 0 ? target : document.querySelector<HTMLElement>(".dock [data-cart-dock]");
  if (!visible) return;
  const a = from.getBoundingClientRect();
  const b = visible.getBoundingClientRect();
  const img = document.createElement("img");
  img.src = src;
  img.className = "fly";
  const size = Math.min(a.width, a.height, 140);
  Object.assign(img.style, { width: `${size}px`, height: `${size}px`, left: `${a.left + a.width / 2 - size / 2}px`, top: `${a.top + a.height / 2 - size / 2}px` });
  document.body.appendChild(img);
  const dx = b.left + b.width / 2 - (a.left + a.width / 2);
  const dy = b.top + b.height / 2 - (a.top + a.height / 2);
  gsap
    .timeline({ onComplete: () => img.remove() })
    .to(img, { x: dx, duration: 0.8, ease: "power1.inOut" }, 0)
    .to(img, { y: dy, duration: 0.8, ease: "back.in(1.4)" }, 0)
    .to(img, { scale: 0.18, opacity: 0.9, duration: 0.8, ease: "power2.in" }, 0)
    .to(visible, { scale: 1.25, duration: 0.18, yoyo: true, repeat: 1, ease: "power2.out" }, 0.72);
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const lenisRef = useRef<Lenis | null>(null);
  const [lines, setLines] = useState<CartLine[]>([]);
  const [open, setOpen] = useState(false);
  const [viewing, setViewing] = useState<Item | null>(null);
  const [lastAdded, setLastAdded] = useState<CartState["lastAdded"]>(null);
  const loaded = useRef(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const lenis = new Lenis({ duration: 1.2, smoothWheel: !reduce, wheelMultiplier: 0.95 });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const raf = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  // Restore the cart (only lines whose dish still exists), then keep it saved.
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CART_KEY) ?? "[]") as CartLine[];
      setLines(saved.filter((l) => findItem(l.id) && l.qty > 0));
    } catch {}
    loaded.current = true;
  }, []);
  useEffect(() => {
    if (!loaded.current) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(lines));
    } catch {}
  }, [lines]);

  useEffect(() => {
    if (!open && !viewing) return;
    lenisRef.current?.stop();
    return () => lenisRef.current?.start();
  }, [open, viewing]);

  const add = useCallback<CartState["add"]>((item, sel, qty = 1, from) => {
    const s = sel ?? defaultSelection(item);
    const key = `${item.id}|${s.variant ?? ""}|${JSON.stringify(s.choices)}`;
    const unit = unitPrice(item, s);
    setLines((prev) => {
      const found = prev.find((l) => l.key === key);
      if (found) return prev.map((l) => (l.key === key ? { ...l, qty: l.qty + qty } : l));
      return [...prev, { key, id: item.id, variant: s.variant, choices: s.choices, qty, unit }];
    });
    setLastAdded({ id: item.id, at: Date.now() });
    if (from) flyToCart(from, item.img);
  }, []);

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, qty } : l))));
  }, []);

  const value = useMemo<CartState>(
    () => ({
      lines,
      count: lines.reduce((n, l) => n + l.qty, 0),
      subtotal: Math.round(lines.reduce((s, l) => s + l.unit * l.qty, 0) * 100) / 100,
      open,
      setOpen,
      add,
      setQty,
      clear: () => setLines([]),
      viewing,
      view: setViewing,
      lastAdded,
    }),
    [lines, open, add, setQty, viewing, lastAdded],
  );

  return (
    <LenisContext.Provider value={lenisRef}>
      <CartContext.Provider value={value}>{children}</CartContext.Provider>
    </LenisContext.Provider>
  );
}
