"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import { allergens, basePrice, drinks, food, formatPrice, orderable, tagLabels, type Category, type Item, type Tag } from "@/data/menu";
import { site } from "@/data/site";
import { MENU_CATEGORY_EVENT } from "./Kitchens";
import { useCart } from "./Providers";
import { Close, Download, Flame, Leaf, Plus, Search } from "./Icons";

type Book = "food" | "drinks";
type Filter = "veg" | "vegan" | "scharf";

const filters: { id: Filter; label: string }[] = [
  { id: "veg", label: "Vegetarisch" },
  { id: "vegan", label: "Vegan" },
  { id: "scharf", label: "Scharf" },
];

const matchesFilter = (it: Item, f: Filter | null) => {
  if (!f) return true;
  // Vegan dishes are vegetarian too.
  if (f === "veg") return !!it.tags?.some((t) => t === "veg" || t === "vegan");
  return !!it.tags?.includes(f);
};

const normalize = (s: string) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

export function TagIcon({ tag }: { tag: Tag }) {
  if (tag === "veg" || tag === "vegan")
    return (
      <span className={`mtag mtag--${tag}`} title={tagLabels[tag]}>
        <Leaf width={12} height={12} />
        {tag === "vegan" ? "Vegan" : "Veggie"}
      </span>
    );
  if (tag === "scharf")
    return (
      <span className="mtag mtag--hot" title="Scharf">
        <Flame width={12} height={12} />
        Scharf
      </span>
    );
  return <span className={`mtag mtag--${tag}`}>{tagLabels[tag]}</span>;
}

/** Product card: photo, name, short description, price and a quick add button. */
function Card({ it }: { it: Item }) {
  const { add, view } = useCart();
  const price = basePrice(it);
  const needsChoice = !!(it.variants?.length || it.options?.length);
  const imgRef = useRef<HTMLImageElement>(null);

  return (
    <article className="pcard" onClick={() => view(it)} data-cursor="Details">
      <div className="pcard__img">
        <img ref={imgRef} src={it.img} alt={it.name} loading="lazy" />
        {!!it.tags?.length && (
          <div className="pcard__tags">
            {it.tags.map((t) => (
              <TagIcon key={t} tag={t} />
            ))}
          </div>
        )}
      </div>
      <div className="pcard__body">
        <h4>{it.name}</h4>
        {it.desc && <p>{it.desc}</p>}
        <div className="pcard__foot">
          <b className="pcard__price">
            {price === undefined ? "Preis auf Anfrage" : `${it.variants ? "ab " : ""}${formatPrice(price)}`}
          </b>
          {orderable(it) && (
            <button
              className="pcard__add"
              aria-label={`${it.name} in den Warenkorb`}
              onClick={(e) => {
                e.stopPropagation();
                // Dishes with choices (size, pasta, spice level…) open the dialog first.
                if (needsChoice) view(it);
                else add(it, undefined, 1, imgRef.current);
              }}
            >
              <Plus width={20} height={20} />
            </button>
          )}
        </div>
      </div>
    </article>
  );
}

function CategoryBlock({ c, items }: { c: Category; items: Item[] }) {
  return (
    <div className="mcat">
      <header className="mcat__head">
        <span className="mcat__kicker">{c.kicker}</span>
        <h3>{c.title}</h3>
        {c.note && <p>{c.note}</p>}
      </header>
      <div className="mcat__grid">
        {items.map((it) => (
          <Card it={it} key={it.id} />
        ))}
      </div>
      {c.extras && (
        <div className="mcat__extras">
          <b>{c.extras.title}</b>
          {c.extras.lines.map((l) => (
            <p key={l}>{l}</p>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Menu() {
  const [book, setBook] = useState<Book>("food");
  const [cat, setCat] = useState(food[0].id);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter | null>(null);
  const [legend, setLegend] = useState(false);
  const body = useRef<HTMLDivElement>(null);
  const chips = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  const cats = book === "food" ? food : drinks;
  const searching = query.trim().length > 1 || filter !== null;

  // Searching or filtering looks through every category of the open book; otherwise show one category.
  const results = useMemo(() => {
    const q = normalize(query.trim());
    const list = searching ? cats : cats.filter((c) => c.id === cat);
    return list
      .map((c) => ({
        c,
        items: c.items.filter((it) => matchesFilter(it, filter) && (q.length < 2 || normalize(`${it.name} ${it.desc ?? ""} ${c.title}`).includes(q))),
      }))
      .filter((r) => r.items.length);
  }, [cats, cat, query, filter, searching]);

  const count = results.reduce((n, r) => n + r.items.length, 0);

  useEffect(() => {
    const on = (e: Event) => {
      const id = (e as CustomEvent<string>).detail;
      setBook("food");
      setCat(id);
      setQuery("");
      setFilter(null);
    };
    window.addEventListener(MENU_CATEGORY_EVENT, on);
    return () => window.removeEventListener(MENU_CATEGORY_EVENT, on);
  }, []);

  // Cards rise in whenever the list changes.
  useEffect(() => {
    if (!body.current) return;
    gsap.fromTo(body.current.querySelectorAll(".mcat__head, .pcard, .mcat__extras"), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.03, ease: "power3.out", overwrite: true });
  }, [results]);

  // Keep the active chip centred in the horizontally scrolling bar. (Not scrollIntoView: that would also scroll the page.)
  useEffect(() => {
    const bar = chips.current;
    const el = bar?.querySelector<HTMLElement>(".chip.is-active");
    if (!bar || !el) return;
    bar.scrollTo({ left: el.offsetLeft - bar.clientWidth / 2 + el.offsetWidth / 2, behavior: "smooth" });
  }, [cat, book]);

  // Phones pin only the category chips: the bar is pulled up by the height of its toolbar (CSS var --tb).
  useEffect(() => {
    const el = bar.current;
    const tools = el?.querySelector<HTMLElement>(".menu__toolbar");
    if (!el || !tools) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--tb", `${tools.offsetHeight + 10}px`));
    ro.observe(tools);
    return () => ro.disconnect();
  }, []);

  const switchBook = (b: Book) => {
    setBook(b);
    setCat((b === "food" ? food : drinks)[0].id);
  };

  return (
    <section className="menu paper" id="speisekarte">
      <div className="container">
        <header className="menu__head">
          <div>
            <p className="eyebrow">
              <span className="eyebrow__rule" />
              Speisekarte & Bestellung
            </p>
            <h2 className="h2">
              Frisch gekocht.
              <br />
              <em>Direkt bestellt.</em>
            </h2>
          </div>
          <div className="menu__pdfs">
            <span>Karten als PDF</span>
            {site.pdfs.map((p) => (
              <a key={p.url} href={p.url} target="_blank" rel="noopener">
                <Download width={16} height={16} />
                {p.label}
              </a>
            ))}
          </div>
        </header>

        <div className="menu__bar" ref={bar}>
          <div className="menu__toolbar">
            <div className="switch" role="tablist" aria-label="Karte wählen">
              <button role="tab" aria-selected={book === "food"} className={book === "food" ? "is-active" : ""} onClick={() => switchBook("food")}>
                Speisen
              </button>
              <button role="tab" aria-selected={book === "drinks"} className={book === "drinks" ? "is-active" : ""} onClick={() => switchBook("drinks")}>
                Getränke
              </button>
              <span className="switch__pill" style={{ transform: `translateX(${book === "food" ? 0 : 100}%)` }} />
            </div>

            <label className="search">
              <Search width={18} height={18} />
              <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder={book === "food" ? "Gericht suchen, z. B. Curry" : "Getränk suchen"} aria-label="Karte durchsuchen" />
              {query && (
                <button onClick={() => setQuery("")} aria-label="Suche leeren">
                  <Close width={16} height={16} />
                </button>
              )}
            </label>

            {book === "food" && (
              <div className="filters">
                {filters.map((f) => (
                  <button key={f.id} className={`filter ${filter === f.id ? "is-active" : ""}`} onClick={() => setFilter((v) => (v === f.id ? null : f.id))} aria-pressed={filter === f.id}>
                    {f.id === "scharf" ? <Flame width={15} height={15} /> : <Leaf width={15} height={15} />}
                    {f.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className={`chips ${searching ? "is-muted" : ""}`} ref={chips} data-lenis-prevent>
            {cats.map((c) => (
              <button
                key={c.id}
                className={`chip ${!searching && cat === c.id ? "is-active" : ""}`}
                onClick={() => {
                  setCat(c.id);
                  setQuery("");
                  setFilter(null);
                }}
              >
                {c.title}
                <small>{c.items.length}</small>
              </button>
            ))}
          </div>
        </div>

        <div className="menu__body" ref={body}>
          {searching && <p className="menu__count">{count ? `${count} Treffer` : "Nichts gefunden – probiert einen anderen Begriff."}</p>}
          {results.map((r) => (
            <CategoryBlock key={r.c.id} c={r.c} items={r.items} />
          ))}
        </div>

        <footer className="menu__foot">
          <button className="text-link text-link--dark" onClick={() => setLegend(true)}>
            Allergene & Zusatzstoffe
          </button>
          <span>Alle Preise in Euro inkl. MwSt. Fragt unser Team gerne nach Allergenen.</span>
        </footer>
      </div>

      <div className={`modal ${legend ? "is-open" : ""}`} aria-hidden={!legend} onClick={() => setLegend(false)}>
        <div className="modal__panel" role="dialog" aria-label="Allergene und Zusatzstoffe" onClick={(e) => e.stopPropagation()} data-lenis-prevent>
          <button className="modal__close" onClick={() => setLegend(false)} aria-label="Schließen">
            <Close />
          </button>
          <h3>Allergene & Zusatzstoffe</h3>
          <dl className="legend">
            {allergens.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
