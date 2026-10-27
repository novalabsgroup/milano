// Speisekarte und Getränkekarte, übernommen aus den PDF-Karten von Milano Heidhof (Stand Oktober 2026).
// Preise in Euro. Allergene als Buchstaben/Zahlen wie auf der gedruckten Karte (Legende: `allergens`).
// Produktfotos liegen unter public/menu/<id>.webp; `img` überschreibt das für geteilte oder echte Fotos.

export type Tag = "veg" | "vegan" | "scharf" | "tipp" | "beliebt" | "neu";

/** A choice the guest makes before adding to the cart. `add` raises the price of that choice. */
export type Choice = { label: string; add?: number };
export type Option = { label: string; choices: Choice[] };
/** Sizes with their own price (e.g. 0,15 l / 0,25 l). */
export type Variant = { label: string; price: number };

export type Item = {
  id: string;
  name: string;
  desc?: string;
  /** Omitted together with `variants` = price on request, not orderable online. */
  price?: number;
  variants?: Variant[];
  options?: Option[];
  tags?: Tag[];
  allergens?: string;
  img: string;
};

export type Category = {
  id: string;
  title: string;
  kicker: string;
  note?: string;
  items: Item[];
  extras?: { title: string; lines: string[] };
};

type Raw = Omit<Item, "id" | "img"> & { key: string; img?: string; noOptions?: boolean };

const c = (choices: string[]): Choice[] => choices.map((label) => ({ label }));

const fleisch: Option = { label: "Fleisch", choices: c(["Schwein", "Hähnchen"]) };
const nudeln: Option = { label: "Pasta", choices: c(["Spaghetti", "Tagliatelle", "Penne", "Tortelloni"]) };
const schaerfe: Option = { label: "Schärfe", choices: c(["Mild +", "Scharf ++", "Traditionell +++"]) };
const garstufe: Option = { label: "Garstufe", choices: c(["Englisch", "Medium", "Durch"]) };
const dressing: Option = { label: "Dressing", choices: c(["Balsamico", "Joghurt", "French", "Honig-Senf"]) };
const glas: Variant[] = [
  { label: "0,15 l", price: 4.5 },
  { label: "0,25 l", price: 6.9 },
];

/** Builds a category: ids are "<category>-<key>", images default to /menu/<id>.webp, and category options apply to every item unless it opts out. */
function cat(id: string, title: string, kicker: string, raw: Raw[], extra: { note?: string; options?: Option[]; extras?: Category["extras"] } = {}): Category {
  return {
    id,
    title,
    kicker,
    note: extra.note,
    extras: extra.extras,
    items: raw.map(({ key, img, noOptions, options, ...rest }) => ({
      ...rest,
      id: `${id}-${key}`,
      img: img ?? `/menu/${id}-${key}.webp`,
      options: [...(noOptions ? [] : extra.options ?? []), ...(options ?? [])],
    })),
  };
}

export const food: Category[] = [
  cat("vorspeisen", "Vorspeisen & Suppen", "Perfekter Start", [
    { key: "pizzabrot", name: "Pizzabrot für Zwei", desc: "Knusprig gebackenes Pizzabrot mit Olivenöl & Oregano, dazu hausgemachtes Zaziki", price: 5.9, tags: ["veg"], allergens: "a,g" },
    { key: "pizzabroetchen", name: "Pizzabrötchen", desc: "Knusprige Pizzabrötchen mit selbstgemachter Kräuterbutter", price: 5.9, tags: ["veg"], allergens: "a,g" },
    { key: "caprese", name: "Caprese", desc: "Mozzarella, Cherry-Tomaten, frischer Basilikum, Balsamico-Vinaigrette & Balsamico-Crème", price: 7.9, tags: ["veg", "tipp"], allergens: "g,o" },
    { key: "tomatensuppe", name: "Tomatencrèmesuppe", desc: "Fruchtig-süße Tomaten in cremiger Konsistenz, dazu knusprige Pizzabrötchen", price: 5.9, tags: ["veg"], allergens: "g" },
    { key: "brokkolisuppe", name: "Brokkolicrèmesuppe", desc: "Hausgemachte Crèmesuppe aus frischem Brokkoli, dazu knusprige Pizzabrötchen", price: 5.9, tags: ["veg"], allergens: "g" },
    { key: "samosa", name: "Samosa", desc: "Handgemachte, knusprige Teigtaschen, gefüllt mit Gemüse & indischen Gewürzen, dazu Dip", price: 6.9, tags: ["veg"], allergens: "4", img: "/gallery/samosa.webp" },
    { key: "pakora", name: "Pakora", desc: "Unser Geheimtipp: hausgemachte, pikante Pakoras aus Kichererbsen, Gemüse & indischen Gewürzen, dazu Dip", price: 6.9, tags: ["veg", "tipp"], allergens: "4", img: "/gallery/pakora.webp" },
  ]),
  cat("signatures", "Signatures", "Unsere Spezialitäten", [
    { key: "surf-turf", name: "Surf & Turf Grillteller", desc: "Rumpsteak, Schweinerückensteak, Hähnchenbrustfilet, Scampi, hausgemachte Kräuterbutter, Pommes Frites & Salat", price: 32.9, tags: ["beliebt"], allergens: "g,b", img: "/img/surf-turf.webp", options: [garstufe] },
    { key: "salmone", name: "Salmone Griglia", desc: "Gegrilltes Lachsfilet in Rotweinbuttersoße, feines Gemüse, Pasta & Salat", price: 26.9, allergens: "d,g", img: "/img/salmon.webp" },
    { key: "pizza-scampi", name: "Pizza Scampi", desc: "30 cm Pizza mit Scampi, Cherry-Tomaten, Rucola & Olivenöl. Begrenzt verfügbar", price: 16.9, tags: ["tipp"], allergens: "g,b", img: "/img/pizza.webp" },
    { key: "haehnchengulasch", name: "Hähnchengulasch", desc: "Hähnchenbrust, Champignons, Paprika & Zwiebeln in pikanter Tomatensahnesoße, dazu Reis", price: 16.9, allergens: "g" },
  ]),
  cat(
    "grill",
    "Vom Grill",
    "Qualität, die man schmeckt",
    [
      { key: "rumpsteak", name: "Premium Rumpsteak 220 g", desc: "Argentinisches Rumpsteak mit hausgemachter Kräuterbutter, auf den Punkt gegrillt", price: 18.9, img: "/gallery/rumpsteak.webp", options: [garstufe] },
      { key: "rumpsteak-champignons", name: "Rumpsteak mit Champignons & Zwiebeln", desc: "220 g Rumpsteak mit gebratenen Champignons & Zwiebeln, dazu Pommes Frites", price: 26.7, tags: ["tipp"], options: [garstufe] },
      { key: "schweinesteak", name: "Schweinerückensteak 250 g", desc: "Klassisch gegrillt", price: 15.9 },
      { key: "haehnchenbrust", name: "Hähnchenbrustfilet 250 g", desc: "Klassisch gegrillt", price: 9.9 },
    ],
    {
      note: "Wählt eure Lieblingssoße & Beilage dazu.",
      extras: {
        title: "Soßen & Beilagen je 3,90",
        lines: [
          "Hausgemachte Kräuterbutter · Sauce Hollandaise · Sauce Bearnaise · Pfefferrahm · Gorgonzolacrème · Champignons in Sahnesoße · Gebratene Zwiebeln & Champignons · Mafia (Paprika, Champignons, Zwiebeln, Peperoni, Tomatensahne)",
          "Pommes Frites · Reis · Bratkartoffeln · Pasta · Gartensalat",
          "Dips: Aioli 1,50 · Mayonnaise, Ketchup, Senf, BBQ je 0,50",
        ],
      },
      options: [
        { label: "Soße", choices: [{ label: "Ohne" }, ...["Kräuterbutter", "Hollandaise", "Bearnaise", "Pfefferrahm", "Gorgonzolacrème", "Champignonrahm", "Zwiebeln & Champignons", "Mafia"].map((label) => ({ label, add: 3.9 }))] },
        { label: "Beilage", choices: [{ label: "Ohne" }, ...["Pommes Frites", "Reis", "Bratkartoffeln", "Pasta", "Gartensalat"].map((label) => ({ label, add: 3.9 }))] },
      ],
    },
  ),
  cat(
    "indisch",
    "Indisch",
    "Wie scharf darf es sein?",
    [
      { key: "murgh-makhani", name: "Murgh Makhani", desc: "Marinierte Hähnchenoberkeule mit Mandeln & Kokos in fruchtiger Buttercurrysoße", price: 16.9, tags: ["tipp"], allergens: "g,h", img: "/img/curry.webp" },
      { key: "murgh-sabji", name: "Murgh Sabji", desc: "Traditionelles Hähnchencurry aus Hähnchenoberkeule & tagesfrischem Gemüse", price: 16.9, allergens: "g" },
      { key: "chicken-curry", name: "Chicken Curry", desc: "Marinierte Hähnchenoberkeule mit Kurkuma, Kreuzkümmel & Koriander", price: 16.9, allergens: "g" },
      { key: "murgh-palak", name: "Murgh Palak", desc: "Hähnchencurry mit Spinat & indischen Gewürzen", price: 16.9, tags: ["beliebt"], allergens: "g" },
      { key: "murgh-mirch", name: "Murgh Mirch Masala", desc: "Hähnchenoberkeule in scharfer Currysoße aus grünem Chili", price: 16.9, tags: ["scharf"], allergens: "g" },
      { key: "lamm-curry", name: "Lamm Curry", desc: "Lammfleisch nach nordindischem Rezept mit Zimt, Kardamom & Kreuzkümmel", price: 19.9, allergens: "g" },
      { key: "lamm-kashmiri", name: "Lamm Kashmiri", desc: "Fruchtiges Lammcurry mit Rosinen, Ananas & Mandeln", price: 19.9, allergens: "g,h" },
      { key: "lamm-masala", name: "Lamm Masala", desc: "Lammfleisch in scharfer Currysoße aus grünem Chili & traditionellen Gewürzen", price: 19.9, tags: ["tipp", "scharf"] },
      { key: "lamm-palak", name: "Lamm Palak", desc: "Lammfleisch in Currysoße mit Blattspinat", price: 19.9 },
      { key: "naan", name: "Naan Brot", desc: "Knusprig & ofenfrisch mit Knoblauch & Koriander", price: 2.9, tags: ["veg"], allergens: "g", noOptions: true },
      { key: "raita", name: "Raita", desc: "Indischer Joghurt-Dip mit Gemüse & Gewürzen", price: 2.9, tags: ["veg"], allergens: "g", noOptions: true },
    ],
    { note: "Alle Currys mit Basmatireis. Schärfegrad nach Wahl: mild + · scharf ++ · traditionell +++", options: [schaerfe] },
  ),
  cat(
    "veggie",
    "Vegetarisch & Vegan",
    "Fleischlos lecker",
    [
      { key: "paneer-spezial", name: "Paneer Spezial", desc: "Hausgemachter Paneer & Paprikastreifen in spezieller Currycremesoße", price: 16.9, tags: ["veg", "tipp"], allergens: "g" },
      { key: "palak-paneer", name: "Palak Paneer", desc: "Hausgemachter Paneer mit Spinat in Currysoße", price: 15.9, tags: ["veg"], allergens: "g" },
      { key: "shahi-paneer", name: "Shahi Paneer", desc: "Hausgemachter Paneer in Buttercurrysoße", price: 15.9, tags: ["veg"], allergens: "g" },
      { key: "dal-tarka", name: "Dal Tarka", desc: "Klassisches indisches Gericht aus Mung- & Masur-Linsen in traditioneller Currysoße", price: 15.9, tags: ["vegan"] },
      { key: "chana-masala", name: "Chana Masala", desc: "Kichererbsen, Tomaten, Zwiebeln & Kartoffeln mit indischen Gewürzen in Currysoße", price: 15.9, tags: ["vegan"] },
    ],
    { note: "Paneer aus eigener Herstellung, mit Milch frisch vom Bauern. Alle Gerichte mit Basmatireis.", options: [schaerfe] },
  ),
  cat(
    "schnitzel",
    "Schnitzel",
    "Metzgerfrisch & frisch zubereitet",
    [
      { key: "wiener", name: "Wiener Art", desc: "Mit Zitrone", price: 15.9, allergens: "a,c,g" },
      { key: "holsteiner", name: "Holsteiner Art", desc: "Zwei Spiegeleier aus Freilandhaltung", price: 15.9, allergens: "a,c,g" },
      { key: "rahm", name: "Rahmschnitzel", desc: "Rahmsoße", price: 16.9, allergens: "a,c,g" },
      { key: "pfefferrahm", name: "Pfefferrahmschnitzel", desc: "Pfefferkörner in Rahmsoße", price: 16.9, allergens: "a,c,g", img: "/gallery/pfefferrahmschnitzel.webp" },
      { key: "champignonrahm", name: "Champignonrahmschnitzel", desc: "Champignons in Rahmsoße", price: 17.9, tags: ["beliebt"], allergens: "a,c,g", img: "/img/schnitzel.webp" },
      { key: "sahne", name: "Sahneschnitzel", desc: "Sahnesoße", price: 17.9, tags: ["tipp"], allergens: "a,c,g" },
      { key: "bearnaise", name: "Schnitzel Bearnaise", desc: "Sauce Bearnaise", price: 17.9, allergens: "a,c,g,l" },
      { key: "hollandaise", name: "Schnitzel Hollandaise", desc: "Sauce Hollandaise", price: 17.9, allergens: "a,c,g,l" },
      { key: "cipolle-funghi", name: "Cipolle e Funghi", desc: "Gebratene Zwiebeln & Champignons", price: 17.9, allergens: "a,c,g" },
      { key: "bombay", name: "Schnitzel Bombay", desc: "Ananas in Curryrahmsoße", price: 17.9, allergens: "a,c,g" },
      { key: "gorgonzola", name: "Schnitzel Gorgonzola", desc: "Sahnecrèmesoße mit Gorgonzola Intenso DOP", price: 18.9, allergens: "a,c,g" },
      { key: "quattro-formaggi", name: "Schnitzel Quattro Formaggi", desc: "Gouda, Mozzarella, Feta & Gorgonzola Intenso DOP in Sahnecrèmesoße", price: 18.9, allergens: "a,c,g" },
      { key: "mailaender", name: "Mailänder Art", desc: "Frische Tomaten in Tomatensoße, mit Käse überbacken", price: 18.9, allergens: "a,c,g" },
      { key: "hawaii", name: "Schnitzel Hawaii", desc: "Ananas & Schinken in Rahmsoße, mit Käse überbacken", price: 18.9, allergens: "a,c,g,1,3" },
      { key: "heidhof", name: "Schnitzel Heidhof", desc: "Champignons, Hinterschinken, Zwiebeln & Peperoni in Rahmsoße, mit Käse überbacken", price: 18.9, tags: ["tipp"], allergens: "a,c,g,1,3" },
      { key: "schlemmer", name: "Schlemmer Schnitzel", desc: "Ananas, Hinterschinken & Sauce Bearnaise", price: 19.9, allergens: "a,c,g,l,1,3" },
    ],
    { note: "Wählt zwischen Schwein oder Hähnchen. Alle Schnitzel mit Pommes Frites & Salat.", options: [fleisch] },
  ),
  cat(
    "gyros",
    "Gyros",
    "Frisch vom Spieß",
    [
      { key: "spiess", name: "Gyros vom Spieß", desc: "Mit hausgemachtem Zaziki & Zwiebeln", price: 16.9, allergens: "g", img: "/img/gyros.webp" },
      { key: "sahne", name: "Gyros Sahne", desc: "In Sahnesoße, mit Käse überbacken", price: 17.9, allergens: "g" },
      { key: "hollandaise", name: "Gyros Hollandaise", desc: "In Sauce Hollandaise, mit Käse überbacken", price: 17.9, allergens: "c,g,l" },
      { key: "bearnaise", name: "Gyros Bearnaise", desc: "In Sauce Bearnaise, mit Käse überbacken", price: 17.9, allergens: "c,g,l" },
      { key: "roma", name: "Gyros Roma", desc: "Mit Brokkoli, Peperoni & Zwiebeln in pikanter Tomatensoße, mit Käse überbacken", price: 17.9, allergens: "g" },
      { key: "gorgonzola", name: "Gyros Gorgonzola", desc: "In Gorgonzolasoße, mit Käse überbacken", price: 18.9, allergens: "g" },
      { key: "hawaii", name: "Gyros Hawaii", desc: "Mit Ananas & Hinterschinken in Rahmsoße, mit Käse überbacken", price: 18.9, tags: ["beliebt"], allergens: "g,1,3" },
      { key: "heidhof", name: "Gyros Heidhof", desc: "Mit Champignons, Peperoni, Schinken & Zwiebeln in Rahmsoße, mit Käse überbacken", price: 18.9, allergens: "g" },
    ],
    { note: "Alle Gyros-Gerichte mit Pommes Frites & Salat." },
  ),
  cat(
    "pizza",
    "Pizza",
    "Frisch gebacken in 30 cm",
    [
      { key: "margherita", name: "Margherita", desc: "Tomatensoße, Gouda, Oregano", price: 10.9, tags: ["veg"], allergens: "g" },
      { key: "funghi", name: "Funghi", desc: "Champignons, Gouda, Oregano", price: 11.9, tags: ["veg"], allergens: "g" },
      { key: "salami", name: "Salami", desc: "Gouda, Salami, Oregano", price: 11.9, allergens: "g,l,1,3" },
      { key: "prosciutto", name: "Prosciutto", desc: "Käse, Hinterschinken, Oregano", price: 11.9, allergens: "g,1,3,8" },
      { key: "mozzarella", name: "Mozzarella", desc: "Cherry-Tomaten, Mozzarellascheiben, Basilikum, Balsamico-Crème", price: 13.9, tags: ["veg"], allergens: "g" },
      { key: "hawaii", name: "Hawaii", desc: "Gouda, Ananas, Hinterschinken, Oregano", price: 13.9, allergens: "g,1,3" },
      { key: "tonno", name: "Tonno", desc: "Thunfisch, rote Zwiebeln, Gouda, Oregano", price: 13.9, allergens: "d,g" },
      { key: "vegetaria", name: "Vegetaria", desc: "Champignons, Spinat, Paprika, Zwiebeln, Artischocken, Käse", price: 14.9, tags: ["veg"], allergens: "g" },
      { key: "diavolo", name: "Diavolo", desc: "Salami, Champignons, Paprika, Peperoni, Knoblauch, Gouda", price: 14.9, tags: ["scharf"], allergens: "g,l,1,3" },
      { key: "rustica", name: "Rustica", desc: "Thunfisch, Zwiebeln, Feta, Spinat, Oliven, Gouda", price: 14.9, allergens: "d,g" },
      { key: "rucola", name: "Pizza Rucola", desc: "Käse, Rucola, Prosciutto Crudo, Oregano", price: 14.9, tags: ["tipp"], allergens: "g,1,3" },
      { key: "quattro-formaggi", name: "Quattro Formaggi", desc: "Gouda, Mozzarella, Schafskäse, Gorgonzola Intenso DOP", price: 15.9, tags: ["veg"], allergens: "g" },
      { key: "calzone", name: "Calzone", desc: "Gefüllt mit Hinterschinken, Thunfisch, Champignons, Paprika & Gouda", price: 15.9, allergens: "d,g,1,3" },
      { key: "gyros", name: "Gyros Pizza", desc: "Gouda, hausgemachtes Zaziki, rote Zwiebeln, Gyros", price: 15.9, allergens: "g,m,1,3" },
      { key: "gyrostasche", name: "Gyrostasche", desc: "Gouda, hausgemachtes Zaziki, rote Zwiebeln, Peperoni, Gyros", price: 15.9, allergens: "g,m,1,3" },
      { key: "alaska", name: "Alaska", desc: "Sauce Hollandaise, Krabben, Spinat, Gouda", price: 15.9, allergens: "b,c,g" },
      { key: "frutti-di-mare", name: "Frutti di Mare", desc: "Meeresfrüchte, Knoblauch, Gouda", price: 15.9, allergens: "b,d,g,r" },
      { key: "gamberetti", name: "Gamberetti", desc: "Krabben, Knoblauch, Gouda", price: 15.9, allergens: "b,g" },
    ],
    { note: "Alle Pizzen mit Tomatensugo, Käse & Oregano. Pizzateig aus Weizenmehl (a)." },
  ),
  cat(
    "pasta",
    "Pasta",
    "Spaghetti · Tagliatelle · Penne · Tortelloni",
    [
      { key: "pomodoro", name: "Pomodoro", desc: "Hausgemachte Tomatensoße nach italienischer Rezeptur, Basilikum", price: 13.9, tags: ["vegan"], allergens: "a" },
      { key: "heidhof", name: "Pasta Heidhof", desc: "Brokkoli, Blattspinat, Peperoni & Knoblauch in Tomatensahnesoße", price: 14.9, tags: ["veg", "tipp"], allergens: "g" },
      { key: "pesto", name: "Pesto Genovese", desc: "Basilikum-Pesto & frischer Basilikum", price: 14.9, tags: ["veg"], allergens: "c,g,h,1" },
      { key: "vegetaria", name: "Pasta Vegetaria", desc: "In Knoblauch gebratenes, tagesfrisches Gemüse in Sahnesoße", price: 14.9, tags: ["veg"], allergens: "g" },
      { key: "funghi", name: "Pasta Funghi", desc: "Gebratene Champignons in Sahnesoße", price: 14.9, tags: ["veg"], allergens: "g" },
      { key: "bolognese", name: "Bolognese", desc: "Hausgemachtes Rinderragout nach italienischer Rezeptur", price: 14.9, allergens: "g" },
      { key: "primavera", name: "Primavera", desc: "Hinterschinken in Sahnesoße", price: 14.9, allergens: "g" },
      { key: "quattro-formaggi", name: "Pasta Quattro Formaggi", desc: "Gouda, Mozzarella, Schafskäse & Gorgonzola Intenso DOP in Sahnesoße", price: 15.9, tags: ["veg"], allergens: "g" },
      { key: "carbonara", name: "Carbonara", desc: "Sahne, Eigelb, Speck & Pfeffer", price: 15.9, tags: ["beliebt"], allergens: "c,g" },
      { key: "pollo", name: "Pollo", desc: "Hähnchenbrustfilet, Brokkoli & Knoblauch in Sahnesoße", price: 15.9, allergens: "g" },
      { key: "lasagne", name: "Lasagne", desc: "Mehrfach geschichtet mit hausgemachter Rinderbolognese & Käse", price: 15.9, allergens: "g", noOptions: true },
      { key: "gamberetti", name: "Pasta Gamberetti", desc: "Krabben, Kapern & Knoblauch in Tomatensoße", price: 16.9, allergens: "b,g" },
      { key: "frutti-di-mare", name: "Pasta Frutti di Mare", desc: "In Knoblauch gebratene Meeresfrüchte, Tomatensahnesoße & Petersilie", price: 16.9, allergens: "b,c,f,g,r" },
      { key: "salmone", name: "Pasta Salmone", desc: "Lachs & Knoblauch in Sahnesoße", price: 17.9, allergens: "d,g" },
      { key: "lasagne-salmone", name: "Lasagne Salmone", desc: "Mehrfach geschichtet mit Lachs, Knoblauch, Tomatensahnesoße & Käse", price: 17.9, allergens: "d,g", noOptions: true },
    ],
    {
      note: "Zu jeder Pasta servieren wir frisch gebackene Pizzabrötchen.",
      options: [nudeln, { label: "Extra", choices: [{ label: "Ohne" }, { label: "Mit Käse überbacken", add: 2.5 }] }],
    },
  ),
  cat(
    "scaloppine",
    "Scaloppine",
    "Nach italienischem Rezept",
    [
      { key: "vino-bianco", name: "Scaloppine Vino Bianco", desc: "In Weißweinsoße", price: 16.9, allergens: "g" },
      { key: "pepe-verde", name: "Scaloppine Pepe Verde", desc: "Pfefferkörner in Sahnecrèmesoße", price: 16.9, allergens: "g" },
      { key: "funghi", name: "Scaloppine Funghi", desc: "Sautierte Champignons in Sahnecrèmesoße", price: 16.9, allergens: "g" },
      { key: "pommery", name: "Scaloppine Pommery", desc: "Crèmesoße aus Dijonsenf", price: 17.9, allergens: "g,m" },
      { key: "mozzarella", name: "Scaloppine Mozzarella", desc: "Hinterschinken & gebackener Mozzarella in Tomatensoße", price: 17.9, allergens: "g,1,3" },
      { key: "heidhof", name: "Scaloppine Heidhof", desc: "Gebratene Paprika, Zwiebeln, Champignons & Knoblauch in Tomatensahnesoße", price: 17.9, tags: ["tipp"], allergens: "g" },
      { key: "gorgonzola", name: "Scaloppine Gorgonzola", desc: "In Crèmesoße aus Gorgonzola Intenso DOP & Sahne", price: 18.9, tags: ["beliebt"], allergens: "g" },
    ],
    { note: "Drei gebratene Schweineschnitzel, mit Pommes Frites & Salat." },
  ),
  cat(
    "salate",
    "Salate & Aufläufe",
    "Hausgemacht & saisonal",
    [
      { key: "mista", name: "Insalata Mista", desc: "Gemischter Saisonsalat mit Gurken, Cherry-Tomaten, Möhrenstreifen & Zwiebeln", price: 10.9, tags: ["veg"], options: [dressing] },
      { key: "gemischt", name: "Gemischter Salat", desc: "Saisonsalat mit gegrillter Hähnchenbrust & Champignons, Honig-Senf-Dressing", price: 15.9, tags: ["beliebt"], options: [dressing] },
      { key: "gemuese-spezial", name: "Gemüse Spezial", desc: "Auflauf mit Kartoffeln, Blumenkohl, Brokkoli, Champignons, Zwiebeln & Knoblauch in Tomatensahnesoße, überbacken", price: 14.9, tags: ["veg"], allergens: "g" },
      { key: "spinat-forno", name: "Spinat al Forno", desc: "Blumenkohl, Spinat & Kartoffeln in Sahnesoße, mit Käse überbacken", price: 15.9, tags: ["veg"], allergens: "g" },
      { key: "gemuese-pikant", name: "Pikanter Gemüseauflauf", desc: "Champignons, Brokkoli, Paprika, Zwiebeln & Peperoni in Sauce Hollandaise, überbacken", price: 15.9, tags: ["veg", "beliebt", "scharf"], allergens: "c,g,l" },
      { key: "haehnchen-forno", name: "Hähnchen al Forno", desc: "Hähnchenbrustfilet, Kartoffeln, Brokkoli, Zwiebeln & Peperoni in Sauce Hollandaise, überbacken", price: 16.9, allergens: "c,g,l" },
    ],
    {
      note: "Zu allen Salaten und Aufläufen servieren wir frisch gebackene Pizzabrötchen.",
      extras: {
        title: "Salat-Extras",
        lines: [
          "Gegrillte Rumpsteakstreifen 7,00 · Gegrillte Scampi 6,00 · Meeresfrüchte in Vinaigrette 6,00 · Krabben in Brandweinsoße 6,00",
          "Hähnchenbrust & Champignons 5,00 · Thunfisch, Zwiebeln, Paprika, Oliven & Käse 4,00",
        ],
      },
    },
  ),
  cat("snacks", "Snacks", "Für den kleinen Hunger", [
    {
      key: "nuggets",
      name: "Chicken Nuggets",
      desc: "Knusprige Chicken Nuggets mit Dip nach Wahl",
      variants: [
        { label: "6 Stück", price: 5 },
        { label: "9 Stück", price: 6 },
        { label: "12 Stück", price: 7 },
      ],
      options: [
        { label: "Dip", choices: c(["Süß-Sauer", "BBQ"]) },
        { label: "Beilage", choices: [{ label: "Ohne" }, { label: "Mit Pommes Frites", add: 3.9 }] },
      ],
      allergens: "a",
    },
    { key: "bami", name: "Bami mit Pommes", desc: "Zwei vegetarische Bamischeiben mit Pommes Frites", price: 7.9, tags: ["veg"], allergens: "a,f,l,2,12" },
    { key: "bratrolle", name: "Bratrolle Spezial", desc: "Geflügelbratrolle mit Currysoße, Mayonnaise, Röstzwiebeln & Pommes Frites", price: 8.9, allergens: "a,f,l,m,1,2,3,12" },
    { key: "currywurst", name: "Currywurst", desc: "Bratwurst, Currysoße, Pommes Frites & Röstzwiebeln", price: 9.9, allergens: "m,l,3" },
  ]),
  cat("desserts", "Desserts", "Süßes Finale", [
    { key: "lava-cake", name: "Lava Cake", desc: "Mit Vanilleeis, Karamellsoße & Lotus Biscoff Crumbs", tags: ["beliebt"], img: "/img/lava-cake.webp" },
    { key: "cheesecake", name: "Cheesecake", desc: "Fragt unser Team nach der aktuellen Variante", img: "/gallery/cheesecake.webp" },
    { key: "tiramisu", name: "Tiramisu", desc: "Mascarponecreme mit einem Schuss Amaretto zwischen Löffelbiskuits, mit Kakao verfeinert", price: 7.9, allergens: "a,c,g" },
    { key: "tartufo", name: "Tartufo", desc: "Italienisches Dessert aus Schokoladen- & Haselnusseis mit Kakaopulver", price: 6.9, allergens: "g,h" },
  ]),
];

export const drinks: Category[] = [
  cat("aperitif", "Aperitif", "Before-Dinner-Cocktails", [
    { key: "saison", name: "Aperitif der Saison", desc: "Wechselnd, kreativ und passend zur Jahreszeit. Fragt unser Team!", price: 8.9, tags: ["tipp"] },
    { key: "aperol", name: "Aperol Spritz", desc: "Aperol, Prosecco, Soda, Orangenscheibe", price: 7.9, tags: ["beliebt"] },
    { key: "gin-tonic", name: "Gin Tonic", desc: "Tanqueray Gin & Schweppes Indian Tonic, 0,24 l", price: 7.9, allergens: "10" },
    { key: "lillet", name: "Lillet Wildberry", desc: "Lillet Blanc, Schweppes Wildberry & frische Beeren", price: 7.9 },
    { key: "campari", name: "Campari Orange", desc: "Campari & Orangensaft", price: 7.9 },
    { key: "limoncello", name: "Limoncello Spritz", desc: "Limoncello, Prosecco, Soda, Zitrone", price: 7.9 },
    { key: "mango-bloom", name: "Mango Bloom", desc: "Alkoholfrei: Martini Floreale, Mangosirup, Angostura, Limette, Ginger Ale", price: 7.9 },
  ]),
  cat("cocktails", "Cocktails & Mocktails", "Mixologie", [
    { key: "monat", name: "Cocktail des Monats", desc: "Monatlich wechselnde Specials – sprecht unser Team an", price: 8.5, tags: ["tipp"] },
    { key: "basil-smash", name: "Gin Basil Smash", desc: "Tanqueray Gin, Zitronensaft, Rohrzucker, Basilikum", price: 9.9 },
    { key: "mango-mojito", name: "Mango Mojito", desc: "Frische Minze, Mangosirup, Havana 3 Jahre, Limette, Soda", price: 7.9, tags: ["beliebt"] },
    { key: "brombeer-mule", name: "Brombeer Mule", desc: "Absolut Wodka, Brombeersirup, Ingwersirup, Limette", price: 7.9 },
    { key: "pina-colada", name: "Piña Colada", desc: "Havana 3 Jahre, Kokossirup, Ananassaft, Sahne", price: 7.9 },
    { key: "swimming-pool", name: "Swimming Pool", desc: "Havana 3 Jahre, Absolut, Sahne, Ananassaft, Blue Curaçao", price: 7.9 },
    { key: "indian-moonlight", name: "Indian Moonlight", desc: "Alkoholfrei: Pfirsich, Grenadine, Ananas, Limette, Soda", price: 6.9, tags: ["neu"] },
    { key: "solero", name: "Solero", desc: "Alkoholfrei: Maracujasaft, Vanillesirup, Sahne", price: 6.9 },
    { key: "coconut-kiss", name: "Coconut Kiss", desc: "Alkoholfrei: Kokossirup, Ananassaft, Sahne, Grenadine", price: 6.9 },
    { key: "ipanema", name: "Ipanema", desc: "Alkoholfrei: Rohrzucker, Maracuja, Limette, Ginger Ale", price: 6.9 },
  ]),
  cat("limonaden", "Limonaden & Eistee", "Hausgemacht · 0,4 l", [
    { key: "brombeer", name: "Brombeer-Zitrone", desc: "Brombeere, Zitrone, Rosmarin", price: 4.9, tags: ["neu"] },
    { key: "mango-minze", name: "Mango-Minze", desc: "Mango, Limette, Minze", price: 4.9 },
    { key: "erdbeer", name: "Erdbeer-Basilikum", desc: "Erdbeere, Zitrone, Basilikum", price: 4.9 },
    { key: "kokos", name: "Kokos-Ananas", desc: "Kokosnuss, Limette, Minze", price: 4.9 },
    { key: "orange", name: "Orange-Zitrone", desc: "Orange, Zitrone, Minze", price: 4.9 },
    { key: "pfirsich-eistee", name: "Pfirsich Eistee", desc: "Schwarzer Tee, Pfirsich, Minze", price: 4.9 },
    { key: "zitronen-eistee", name: "Zitronen Eistee", desc: "Schwarzer Tee, Zitrone, Minze", price: 4.9 },
    { key: "mango-gruentee", name: "Mango-Grüntee", desc: "Grüntee, Mango, Minze", price: 4.9 },
  ]),
  cat("wein", "Wein", "Aus Italien", [
    { key: "frascati", name: "Frascati DOC", desc: "Weiß · trocken, Aromen von Äpfeln und wilden Blumen", variants: glas, img: "/menu/wein-weiss.webp" },
    { key: "chardonnay", name: "Chardonnay", desc: "Weiß · vollmundig mit harmonischer Säure", variants: glas, img: "/menu/wein-weiss.webp" },
    { key: "pinot", name: "Pinot Grigio DOC", desc: "Weiß · frisch und fruchtig mit leichtem Bukett", variants: glas, img: "/menu/wein-weiss.webp" },
    { key: "chianti", name: "Chianti DOCG", desc: "Rot · trocken, fruchtig und blumig mit kräftigem Charakter", variants: glas, img: "/menu/wein-rot.webp" },
    { key: "merlot", name: "Merlot IGT", desc: "Rot · voll und kräftig mit dunklen Beerenaromen", variants: glas, img: "/menu/wein-rot.webp" },
    { key: "lambrusco", name: "Lambrusco DOC", desc: "Rot · leicht süßlich und weich mit feinem Perlenspiel", variants: glas },
    { key: "rose", name: "Roséwein DOC", desc: "Rosé · fruchtig mit Noten roter Früchte", variants: glas },
    { key: "flasche", name: "Flaschenwein 0,75 l", desc: "Beliebige Flasche Rot-, Weiß- oder Roséwein", price: 19.9, options: [{ label: "Wein", choices: c(["Weiß", "Rot", "Rosé"]) }] },
  ]),
  cat("heiss", "Kaffee & Tee", "Heißgetränke", [
    { key: "espresso", name: "Espresso", price: 2.5 },
    { key: "ristretto", name: "Ristretto", price: 2.5, img: "/menu/heiss-espresso.webp" },
    { key: "creme", name: "Kaffee Crème", price: 2.5 },
    { key: "doppelt", name: "Espresso doppelt", price: 3.9, img: "/menu/heiss-espresso.webp" },
    { key: "cappuccino", name: "Cappuccino", price: 3.5 },
    { key: "latte", name: "Latte Macchiato", price: 3.5 },
    { key: "milchkaffee", name: "Milchkaffee", price: 3.5 },
    { key: "minztee", name: "Frischer Minztee", price: 3.9 },
    { key: "ingwertee", name: "Frischer Ingwertee", price: 3.9 },
    { key: "beuteltee", name: "Tee", desc: "Grüntee · Pfefferminze · Earl Grey", price: 3.5, options: [{ label: "Sorte", choices: c(["Grüntee", "Pfefferminze", "Earl Grey"]) }] },
  ]),
  cat("bier", "Bier & Alkoholfreies", "Klassisch", [
    { key: "bitburger", name: "Bitburger vom Fass", desc: "0,3 l", price: 3.3, tags: ["beliebt"] },
    { key: "radler", name: "Radler", desc: "0,3 l", price: 3.3 },
    { key: "erdinger", name: "Erdinger Hefeweizen", desc: "0,5 l", price: 4.9, options: [{ label: "Sorte", choices: c(["Weiß", "Dunkel", "Alkoholfrei"]) }] },
    { key: "koelsch", name: "Früh Kölsch", desc: "0,33 l", price: 3.5 },
    { key: "alkoholfrei", name: "Bitburger alkoholfrei", desc: "0,33 l", price: 3.5 },
    { key: "malzbier", name: "Malzbier", desc: "0,33 l", price: 3.5 },
    { key: "softdrinks", name: "Softdrinks", desc: "0,2 l", price: 2.9, options: [{ label: "Sorte", choices: c(["Coca-Cola", "Coca-Cola Zero", "Sprite", "Fanta", "Mezzo Mix"]) }] },
    { key: "saefte", name: "Säfte & Schorlen", desc: "0,2 l", price: 2.9, options: [{ label: "Sorte", choices: c(["Orangensaft", "Apfelsaft", "Ananassaft", "Maracujasaft", "Apfelschorle", "Fruchtsaftschorle"]) }] },
    { key: "schweppes", name: "Schweppes", desc: "0,2 l", price: 2.9, options: [{ label: "Sorte", choices: c(["Bitter Lemon", "Ginger Ale", "Indian Tonic", "Wildberry"]) }] },
    {
      key: "wasser",
      name: "San Pellegrino / Acqua Panna",
      desc: "Mineralwasser oder stilles Wasser",
      variants: [
        { label: "0,25 l", price: 2.9 },
        { label: "0,75 l", price: 6.9 },
      ],
      options: [{ label: "Sorte", choices: c(["San Pellegrino", "Acqua Panna"]) }],
    },
  ]),
  cat("digestif", "Digestif & Whiskey", "Zum Abschluss", [
    { key: "klar", name: "Grappa · Sambuca · Ouzo", desc: "2 cl", price: 2.9, options: [{ label: "Sorte", choices: c(["Grappa", "Sambuca", "Ouzo"]) }] },
    { key: "spirits", name: "Wodka · Tequila · Rum", desc: "Absolut, Sierra, Havana – 2 cl", price: 2.9, options: [{ label: "Sorte", choices: c(["Absolut Wodka", "Sierra Tequila", "Havana Rum"]) }] },
    { key: "likoer", name: "Baileys · Amaretto · Ramazzotti", desc: "4 cl", price: 4.5, options: [{ label: "Sorte", choices: c(["Baileys", "Amaretto", "Ramazzotti"]) }] },
    { key: "limoncello", name: "Limoncello", desc: "2 cl", price: 4.5 },
    { key: "jw-red", name: "Johnnie Walker Red Label", desc: "4 cl", price: 4.9, img: "/menu/digestif-whisky.webp" },
    { key: "jw-black", name: "Johnnie Walker Black Label", desc: "4 cl", price: 6.9, img: "/menu/digestif-whisky.webp" },
    { key: "chivas-12", name: "Chivas Regal 12 J.", desc: "4 cl", price: 7.9, img: "/menu/digestif-whisky.webp" },
    { key: "jw-gold", name: "Johnnie Walker Gold Label", desc: "4 cl", price: 11.9, img: "/menu/digestif-whisky.webp" },
    { key: "chivas-18", name: "Chivas Regal 18 J.", desc: "4 cl", price: 13.9, img: "/menu/digestif-whisky.webp" },
  ]),
];

export const allItems: Item[] = [...food, ...drinks].flatMap((k) => k.items);
export const findItem = (id: string) => allItems.find((i) => i.id === id);

/** The lowest price an item can be ordered for, or undefined when it is price-on-request. */
export const basePrice = (it: Item) => it.price ?? (it.variants ? Math.min(...it.variants.map((v) => v.price)) : undefined);
export const orderable = (it: Item) => basePrice(it) !== undefined;

export const tagLabels: Record<Tag, string> = {
  veg: "Vegetarisch",
  vegan: "Vegan",
  scharf: "Scharf",
  tipp: "Tipp",
  beliebt: "Beliebt",
  neu: "Neu",
};

export const allergens: [string, string][] = [
  ["a", "Glutenhaltiges Getreide"],
  ["b", "Krebstiere"],
  ["c", "Eier"],
  ["d", "Fisch"],
  ["e", "Erdnüsse"],
  ["f", "Soja"],
  ["g", "Milch / Laktose"],
  ["h", "Schalenfrüchte"],
  ["l", "Sellerie"],
  ["m", "Senf"],
  ["n", "Sesam"],
  ["o", "Schwefeldioxid"],
  ["p", "Lupinen"],
  ["r", "Weichtiere"],
  ["1", "mit Konservierungsstoff"],
  ["2", "mit Farbstoff"],
  ["3", "mit Antioxidationsmittel"],
  ["4", "mit Süßungsmittel"],
  ["8", "mit Phosphat"],
  ["10", "chininhaltig"],
  ["12", "mit Geschmacksverstärker"],
];

const eur = new Intl.NumberFormat("de-DE", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const euro = (p: number) => eur.format(p);
export const formatPrice = (p: number) => `${eur.format(p)} €`;
