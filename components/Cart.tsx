"use client";

import { useEffect, useMemo, useState } from "react";
import { allergens as allergenNames, findItem, formatPrice, orderable } from "@/data/menu";
import { delivery, site } from "@/data/site";
import { useOpenStatus } from "@/lib/hours";
import { defaultSelection, lineDetails, unitPrice, useCart, type Selection } from "./Providers";
import { TagIcon } from "./Menu";
import { Bag, Check, Close, Mail, Minus, Phone, Plus, Trash } from "./Icons";

const allergenMap = Object.fromEntries(allergenNames);

/* ───────── Product dialog ───────── */

export function ProductDialog() {
  const { viewing: it, view, add } = useCart();
  const [sel, setSel] = useState<Selection>({ choices: {} });
  const [qty, setQty] = useState(1);

  // Fresh defaults every time a dish opens.
  useEffect(() => {
    if (!it) return;
    setSel(defaultSelection(it));
    setQty(1);
  }, [it]);

  useEffect(() => {
    if (!it) return;
    const on = (e: KeyboardEvent) => e.key === "Escape" && view(null);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [it, view]);

  const unit = it ? unitPrice(it, sel) : 0;
  const canOrder = it ? orderable(it) : false;

  return (
    <div className={`pdialog ${it ? "is-open" : ""}`} aria-hidden={!it} onClick={() => view(null)}>
      {it && (
        <div className="pdialog__panel" role="dialog" aria-label={it.name} onClick={(e) => e.stopPropagation()}>
          <button className="modal__close pdialog__close" onClick={() => view(null)} aria-label="Schließen">
            <Close />
          </button>
          <div className="pdialog__img">
            <img src={it.img} alt={it.name} />
          </div>
          <div className="pdialog__body" data-lenis-prevent>
            {!!it.tags?.length && (
              <div className="pdialog__tags">
                {it.tags.map((t) => (
                  <TagIcon key={t} tag={t} />
                ))}
              </div>
            )}
            <h3>{it.name}</h3>
            {it.desc && <p className="pdialog__desc">{it.desc}</p>}
            {it.allergens && (
              <p className="pdialog__all">
                Allergene & Zusatzstoffe:{" "}
                {it.allergens
                  .split(",")
                  .map((a) => allergenMap[a.trim()] ?? a)
                  .join(", ")}
              </p>
            )}

            {it.variants && (
              <fieldset className="opt">
                <legend>Größe</legend>
                <div className="opt__choices">
                  {it.variants.map((v) => (
                    <button key={v.label} className={`opt__choice ${sel.variant === v.label ? "is-active" : ""}`} onClick={() => setSel((s) => ({ ...s, variant: v.label }))}>
                      {v.label}
                      <small>{formatPrice(v.price)}</small>
                    </button>
                  ))}
                </div>
              </fieldset>
            )}

            {it.options?.map((o) => (
              <fieldset className="opt" key={o.label}>
                <legend>{o.label}</legend>
                <div className="opt__choices">
                  {o.choices.map((c) => (
                    <button
                      key={c.label}
                      className={`opt__choice ${sel.choices[o.label] === c.label ? "is-active" : ""}`}
                      onClick={() => setSel((s) => ({ ...s, choices: { ...s.choices, [o.label]: c.label } }))}
                    >
                      {c.label}
                      {c.add ? <small>+{formatPrice(c.add)}</small> : null}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}

            {canOrder ? (
              <div className="pdialog__buy">
                <div className="qty qty--lg">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Weniger">
                    <Minus width={18} height={18} />
                  </button>
                  <span>{qty}</span>
                  <button onClick={() => setQty((q) => q + 1)} aria-label="Mehr">
                    <Plus width={18} height={18} />
                  </button>
                </div>
                <button
                  className="btn btn--gold pdialog__add"
                  onClick={(e) => {
                    add(it, sel, qty, (e.currentTarget.closest(".pdialog__panel") as HTMLElement).querySelector<HTMLElement>(".pdialog__img img"));
                    view(null);
                  }}
                >
                  <Bag width={20} height={20} />
                  <span className="pdialog__add-long">In den Warenkorb</span>
                  <span className="pdialog__add-short">Hinzufügen</span>
                  <span>· {formatPrice(unit * qty)}</span>
                </button>
              </div>
            ) : (
              <p className="pdialog__ask">
                Preis auf Anfrage – fragt unser Team oder ruft an: <a href={`tel:${site.phoneTel}`}>{site.phoneDisplay}</a>
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────── Cart drawer with checkout ───────── */

type Step = "cart" | "checkout" | "done";
type Mode = "abholung" | "lieferung";
type Form = { name: string; phone: string; street: string; city: string; zone: number; time: string; note: string };

const emptyForm: Form = { name: "", phone: "", street: "", city: "", zone: 0, time: "", note: "" };

export function CartDrawer() {
  const { lines, subtotal, open, setOpen, setQty, clear, count } = useCart();
  const status = useOpenStatus();
  const [step, setStep] = useState<Step>("cart");
  const [mode, setMode] = useState<Mode>("abholung");
  const [form, setForm] = useState<Form>(emptyForm);
  const [order, setOrder] = useState<{ no: string; mail: string; total: number } | null>(null);

  useEffect(() => {
    const on = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", on);
    return () => window.removeEventListener("keydown", on);
  }, [setOpen]);

  // An emptied cart always goes back to the first step (except right after ordering).
  useEffect(() => {
    if (!lines.length && step === "checkout") setStep("cart");
  }, [lines.length, step]);

  const zone = delivery[form.zone];
  const fee = mode === "lieferung" ? zone.fee : 0;
  const total = subtotal + fee;
  const missing = mode === "lieferung" ? Math.max(0, zone.min - subtotal) : 0;
  const valid = form.name.trim().length > 1 && form.phone.replace(/\D/g, "").length >= 6 && (mode === "abholung" || (form.street.trim() && form.city.trim())) && missing === 0;

  const set = (k: keyof Form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setForm((f) => ({ ...f, [k]: k === "zone" ? Number(e.target.value) : e.target.value }));

  const orderText = useMemo(() => {
    const rows = lines.map((l) => {
      const it = findItem(l.id);
      const details = lineDetails(l);
      return `${l.qty}× ${it?.name ?? l.id}${details ? ` (${details})` : ""} – ${formatPrice(l.unit * l.qty)}`;
    });
    return { rows };
  }, [lines]);

  const submit = () => {
    const no = String(Date.now()).slice(-6);
    const body = [
      `Neue Bestellung #${no} über die Website`,
      "",
      `Art: ${mode === "lieferung" ? "Lieferung" : "Abholung"}`,
      `Name: ${form.name}`,
      `Telefon: ${form.phone}`,
      ...(mode === "lieferung" ? [`Adresse: ${form.street}, ${form.city}`, `Liefergebiet: ${zone.area}`] : []),
      `Wunschzeit: ${form.time || "So schnell wie möglich"}`,
      ...(form.note.trim() ? [`Anmerkung: ${form.note.trim()}`] : []),
      "",
      ...orderText.rows,
      "",
      `Zwischensumme: ${formatPrice(subtotal)}`,
      ...(fee ? [`Liefergebühr: ${formatPrice(fee)}`] : []),
      `Gesamt: ${formatPrice(total)}`,
    ].join("\n");
    const mail = `mailto:${site.email}?subject=${encodeURIComponent(`Bestellung #${no} – ${mode === "lieferung" ? "Lieferung" : "Abholung"} – ${form.name}`)}&body=${encodeURIComponent(body)}`;
    setOrder({ no, mail, total });
    setStep("done");
    window.location.href = mail;
  };

  const restart = () => {
    clear();
    setOrder(null);
    setStep("cart");
    setOpen(false);
  };

  return (
    <div className={`drawer ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <div className="drawer__backdrop" onClick={() => setOpen(false)} />
      <aside className="drawer__panel" role="dialog" aria-label="Warenkorb">
        <header className="drawer__head">
          <div>
            <span className="drawer__kicker">{step === "cart" ? "Warenkorb" : step === "checkout" ? "Bestellung" : "Fertig"}</span>
            <h3>{step === "cart" ? `${count} Artikel` : step === "checkout" ? "Abholung oder Lieferung?" : "Danke!"}</h3>
          </div>
          <button className="modal__close" style={{ position: "static" }} onClick={() => setOpen(false)} aria-label="Warenkorb schließen">
            <Close width={20} height={20} />
          </button>
        </header>

        <div className="drawer__steps" aria-hidden>
          {["Warenkorb", "Details", "Fertig"].map((s, i) => (
            <span key={s} className={i <= ["cart", "checkout", "done"].indexOf(step) ? "is-on" : ""}>
              {s}
            </span>
          ))}
        </div>

        {step === "cart" && (
          <>
            <div className="drawer__list" data-lenis-prevent>
              {!lines.length ? (
                <div className="drawer__empty">
                  <img src="/pizza/full.webp" alt="" />
                  <b>Noch nichts im Warenkorb</b>
                  <span>Stöbert in der Speisekarte und tippt auf + bei eurem Lieblingsgericht.</span>
                  <button
                    className="btn btn--dark btn--sm"
                    onClick={() => {
                      setOpen(false);
                      setTimeout(() => document.querySelector("#speisekarte")?.scrollIntoView({ behavior: "smooth" }), 300);
                    }}
                  >
                    Zur Speisekarte
                  </button>
                </div>
              ) : (
                lines.map((l) => {
                  const it = findItem(l.id);
                  if (!it) return null;
                  const details = lineDetails(l);
                  return (
                    <div className="citem" key={l.key}>
                      <img src={it.img} alt="" />
                      <div className="citem__text">
                        <b>{it.name}</b>
                        {details && <small>{details}</small>}
                        <span>{formatPrice(l.unit * l.qty)}</span>
                      </div>
                      <div className="qty">
                        <button onClick={() => setQty(l.key, l.qty - 1)} aria-label={l.qty === 1 ? "Entfernen" : "Weniger"}>
                          {l.qty === 1 ? <Trash width={16} height={16} /> : <Minus width={16} height={16} />}
                        </button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.key, l.qty + 1)} aria-label="Mehr">
                          <Plus width={16} height={16} />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
            <footer className="drawer__foot">
              <div className="drawer__row drawer__row--total">
                <span>Zwischensumme</span>
                <b>{formatPrice(subtotal)}</b>
              </div>
              <button className="btn btn--gold" disabled={!lines.length} onClick={() => setStep("checkout")}>
                Weiter zur Bestellung
              </button>
            </footer>
          </>
        )}

        {step === "checkout" && (
          <>
            <div className="drawer__list drawer__form" data-lenis-prevent>
              {status && !status.open && (
                <p className="drawer__notice">
                  Wir sind gerade geschlossen ({status.detail}). Eure Bestellung bearbeiten wir, sobald wir wieder da sind.
                </p>
              )}
              <div className="switch switch--full" role="tablist">
                <button className={mode === "abholung" ? "is-active" : ""} onClick={() => setMode("abholung")}>
                  Abholung
                </button>
                <button className={mode === "lieferung" ? "is-active" : ""} onClick={() => setMode("lieferung")}>
                  Lieferung
                </button>
                <span className="switch__pill" style={{ transform: `translateX(${mode === "abholung" ? 0 : 100}%)` }} />
              </div>

              {mode === "abholung" ? (
                <p className="drawer__hint">Abholung bei uns: {site.street}, {site.city}</p>
              ) : (
                <label className="field">
                  <span>Liefergebiet</span>
                  <select value={form.zone} onChange={set("zone")}>
                    {delivery.map((d, i) => (
                      <option key={d.area} value={i}>
                        {d.area}
                      </option>
                    ))}
                  </select>
                  <span className="drawer__zone">
                    Anfahrt {formatPrice(zone.fee)} · Mindestbestellwert {formatPrice(zone.min)}
                  </span>
                </label>
              )}

              <div className="field-row">
                <label className="field">
                  <span>Name *</span>
                  <input value={form.name} onChange={set("name")} autoComplete="name" />
                </label>
                <label className="field">
                  <span>Telefon *</span>
                  <input value={form.phone} onChange={set("phone")} type="tel" autoComplete="tel" />
                </label>
              </div>
              {mode === "lieferung" && (
                <div className="field-row">
                  <label className="field">
                    <span>Straße & Hausnummer *</span>
                    <input value={form.street} onChange={set("street")} autoComplete="street-address" />
                  </label>
                  <label className="field">
                    <span>PLZ & Ort *</span>
                    <input value={form.city} onChange={set("city")} autoComplete="address-level2" />
                  </label>
                </div>
              )}
              <label className="field">
                <span>Wunschzeit</span>
                <input value={form.time} onChange={set("time")} type="time" />
              </label>
              <label className="field">
                <span>Anmerkung</span>
                <textarea value={form.note} onChange={set("note")} rows={2} placeholder="z. B. Klingel, Allergien, extra scharf" />
              </label>
            </div>
            <footer className="drawer__foot">
              <div className="drawer__row">
                <span>Zwischensumme</span>
                <span>{formatPrice(subtotal)}</span>
              </div>
              {mode === "lieferung" && (
                <div className="drawer__row">
                  <span>Liefergebühr</span>
                  <span>{formatPrice(fee)}</span>
                </div>
              )}
              <div className="drawer__row drawer__row--total">
                <span>Gesamt</span>
                <b>{formatPrice(total)}</b>
              </div>
              {missing > 0 && <p className="drawer__warn">Noch {formatPrice(missing)} bis zum Mindestbestellwert für dieses Gebiet.</p>}
              <div className="drawer__actions">
                <button className="btn btn--ghost-dark btn--sm" onClick={() => setStep("cart")}>
                  Zurück
                </button>
                <button className="btn btn--gold" disabled={!valid} onClick={submit}>
                  <Mail width={18} height={18} />
                  Bestellung absenden
                </button>
              </div>
            </footer>
          </>
        )}

        {step === "done" && order && (
          <>
            <div className="drawer__list drawer__done" data-lenis-prevent>
              <span className="drawer__check">
                <Check width={34} height={34} />
              </span>
              <b>Bestellung #{order.no}</b>
              <p>
                Eure Bestellung ist in eurem E-Mail-Programm vorbereitet. Bitte dort auf <strong>Senden</strong> tippen, damit sie bei uns ankommt.
              </p>
              <div className="receipt">
                {orderText.rows.map((r) => (
                  <span key={r}>{r}</span>
                ))}
                <b>Gesamt {formatPrice(order.total)}</b>
              </div>
              <a className="text-link text-link--dark" href={order.mail}>
                <Mail width={16} height={16} /> E-Mail erneut öffnen
              </a>
              <a className="text-link text-link--dark" href={`tel:${site.phoneTel}`}>
                <Phone width={16} height={16} /> Lieber anrufen: {site.phoneDisplay}
              </a>
            </div>
            <footer className="drawer__foot">
              <button className="btn btn--dark" onClick={restart}>
                Neue Bestellung
              </button>
            </footer>
          </>
        )}
      </aside>
    </div>
  );
}

/** Small confirmation after adding a dish. */
export function CartToast() {
  const { lastAdded, setOpen, open } = useCart();
  const [visible, setVisible] = useState(false);
  const item = lastAdded ? findItem(lastAdded.id) : null;

  useEffect(() => {
    if (!lastAdded) return;
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 3000);
    return () => clearTimeout(t);
  }, [lastAdded]);

  useEffect(() => {
    if (open) setVisible(false);
  }, [open]);

  return (
    <div className={`toast ${visible ? "is-on" : ""}`} role="status" aria-live="polite">
      {item && <img src={item.img} alt="" />}
      <span>
        <b>{item?.name}</b> ist im Warenkorb
      </span>
      <button className="btn btn--gold btn--sm" onClick={() => (setVisible(false), setOpen(true))}>
        Ansehen
      </button>
    </div>
  );
}

/** Cart button for the nav bar, with the item count. */
export function CartButton({ className = "" }: { className?: string }) {
  const { count, setOpen } = useCart();
  return (
    <button className={`cart-btn ${className}`} onClick={() => setOpen(true)} aria-label={`Warenkorb, ${count} Artikel`} data-cart-target>
      <Bag width={20} height={20} />
      {count > 0 && <span className="cart-btn__count">{count}</span>}
    </button>
  );
}
