// Kontaktdaten, Öffnungszeiten und alle Texte der Seite. Quelle: milano-heidhof.eatbu.com (Oktober 2026).

export const site = {
  name: "Milano Heidhof",
  legalName: "Restaurant Milano Heidhof GmbH",
  street: "Bierstraße 62",
  city: "52134 Herzogenrath",
  phoneTel: "+4924066656223",
  phoneDisplay: "02406 66 56 223",
  email: "Milano-heidhof@gmx.de",
  reserveUrl: "https://reserve.dish.co/316614",
  orderUrl: "https://restaurant-milano-heidhof.order.app.hd.digital/menus",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Restaurant+Milano+Heidhof+Bierstra%C3%9Fe+62+52134+Herzogenrath",
  mapsEmbed: "https://www.google.com/maps?q=Bierstra%C3%9Fe+62,+52134+Herzogenrath&output=embed",
  social: {
    instagram: "https://www.instagram.com/milanoheidhof",
    facebook: "https://www.facebook.com/p/milanoheidhof-100054478614542/",
    tripadvisor:
      "https://www.tripadvisor.com/Restaurant_Review-g1051822-d16668148-Reviews-Restaurant_Milano_Heidhof-Herzogenrath_North_Rhine_Westphalia.html",
  },
  pdfs: [
    { label: "Speisekarte", url: "https://cdn.website.dish.co/media/3b/2f/9263306/Speisekarte.pdf" },
    { label: "Getränkekarte", url: "https://cdn.website.dish.co/media/98/e5/9263307/Getranke.pdf" },
    { label: "Außer-Haus-Karte", url: "https://cdn.website.dish.co/media/ba/2b/9303204/Auer-Haus.pdf" },
  ],
  credit: { name: "Nova Labs Group", url: "https://novalabsgroup.art/" },
  rating: 4.8,
};

/** Öffnungszeiten, Index 0 = Sonntag (wie Date.getDay()). Zeiten in Minuten ab Mitternacht. */
export const hours: { day: string; short: string; slots: [number, number][] }[] = [
  { day: "Sonntag", short: "So", slots: [[12 * 60, 22 * 60]] },
  { day: "Montag", short: "Mo", slots: [] },
  { day: "Dienstag", short: "Di", slots: [[11 * 60 + 30, 14 * 60], [17 * 60, 22 * 60]] },
  { day: "Mittwoch", short: "Mi", slots: [[11 * 60 + 30, 14 * 60], [17 * 60, 22 * 60]] },
  { day: "Donnerstag", short: "Do", slots: [[11 * 60 + 30, 14 * 60], [17 * 60, 22 * 60]] },
  { day: "Freitag", short: "Fr", slots: [[11 * 60 + 30, 14 * 60], [17 * 60, 22 * 60]] },
  { day: "Samstag", short: "Sa", slots: [[16 * 60, 22 * 60]] },
];

export const hero = {
  eyebrow: "Restaurant · Herzogenrath",
  titleTop: "Vier Küchen.",
  titleAccent: "ein Tisch.",
  lead: "Italienische Pizza aus dem Ofen, metzgerfrische Schnitzel, Gyros vom Spieß und indische Currys nach Familienrezept – frisch gekocht, herzlich serviert, im neuen Heidhof.",
};

export const marquee = ["Pizza", "Pasta", "Schnitzel", "Gyros", "Curry", "Rumpsteak", "Scaloppine", "Paneer", "Tiramisu", "Aperol"];

export const kitchens = [
  {
    n: "01",
    land: "Italia",
    title: "Italienisch",
    text: "30-cm-Pizza, frisch gebacken. Pasta mit hausgemachten Soßen, Scaloppine nach italienischem Rezept.",
    img: "/img/pizza.webp",
    category: "pizza",
    dishes: [
      ["Pizza Scampi", 16.9],
      ["Carbonara", 15.9],
      ["Scaloppine Gorgonzola", 18.9],
    ] as [string, number][],
  },
  {
    n: "02",
    land: "Deutschland",
    title: "Deutsch",
    text: "Metzgerfrische Schnitzel in sechzehn Variationen und Steaks vom Grill mit hausgemachter Kräuterbutter.",
    img: "/img/schnitzel.webp",
    category: "schnitzel",
    dishes: [
      ["Schnitzel Heidhof", 18.9],
      ["Pfefferrahmschnitzel", 16.9],
      ["Premium Rumpsteak 220 g", 18.9],
    ] as [string, number][],
  },
  {
    n: "03",
    land: "Ελλάδα",
    title: "Griechisch",
    text: "Gyros frisch vom Spieß, mit hausgemachtem Zaziki – klassisch oder überbacken in cremigen Soßen.",
    img: "/img/gyros.webp",
    category: "gyros",
    dishes: [
      ["Gyros vom Spieß", 16.9],
      ["Gyros Hawaii", 18.9],
      ["Gyros Pizza", 15.9],
    ] as [string, number][],
  },
  {
    n: "04",
    land: "भारत",
    title: "Indisch",
    text: "Currys mit Hähnchen, Lamm oder hausgemachtem Paneer – mild, scharf oder traditionell, ganz wie ihr mögt.",
    img: "/img/curry.webp",
    category: "indisch",
    dishes: [
      ["Murgh Makhani", 16.9],
      ["Lamm Kashmiri", 19.9],
      ["Paneer Spezial", 16.9],
    ] as [string, number][],
  },
];

export const signatures = [
  { name: "Surf & Turf Grillteller", desc: "Rumpsteak, Schweinerücken, Hähnchenbrust & Scampi mit hausgemachter Kräuterbutter", price: 32.9, img: "/img/surf-turf.webp" },
  { name: "Salmone Griglia", desc: "Gegrilltes Lachsfilet in Rotweinbuttersoße, feines Gemüse & Pasta", price: 26.9, img: "/img/salmon.webp" },
  { name: "Pizza Scampi", desc: "30 cm, Scampi, Cherry-Tomaten, Rucola & Olivenöl", price: 16.9, img: "/img/pizza.webp" },
  { name: "Murgh Makhani", desc: "Hähnchen mit Mandeln & Kokos in fruchtiger Buttercurrysoße", price: 16.9, img: "/img/curry.webp" },
  { name: "Lava Cake", desc: "Mit Vanilleeis, Karamellsoße & Lotus Biscoff Crumbs", img: "/img/lava-cake.webp" },
];

/** Wochen-Deals. `day` ist der Wochentag wie Date.getDay() (3 = Mittwoch). */
export const deals = [
  { day: 3, label: "Mittwochs-Deal", title: "Aperol + Pizza", price: 16, text: "Ein Aperol Spritz und eine beliebige Pizza eurer Wahl.", img: "/img/deal-aperol.webp" },
  { day: 4, label: "Donnerstags-Deal", title: "Mango Lassi + Hähnchencurry", price: 19, text: "Ein cremiges Hähnchencurry und ein unglaublich erfrischender Mango Lassi.", img: "/img/deal-lassi.webp" },
];

export const events = [
  {
    label: "Event",
    title: "Brunch-Testwoche im Heidhof",
    sub: "Wir probieren etwas Neues aus",
    text: "Unsere Mittagsschicht wird zur Brunch-Zeit: Heidhof Crunch, Pistazien-Pancakes und eine frische Granola Bowl – dazu Kaffee, Iced Drinks und mehr. Keine feste Startzeit, einfach vorbeikommen, genießen und uns euer Feedback geben.",
    times: ["Di–Fr 11:30–14:00", "So 12:00–15:00"],
    img: "/img/brunch.webp",
  },
  {
    label: "Saison",
    title: "Pfifferling-Saison 2026",
    sub: "Regional & saisonal",
    text: "Solange die Saison läuft, gibt es bei uns Gerichte mit regionalen Pfifferlingen. Fragt unser Team nach den aktuellen Saisonempfehlungen.",
    times: ["Nur solange der Vorrat reicht"],
    img: "/img/pfifferling.webp",
  },
];

export const story = {
  kicker: "Über uns",
  title: "Ein neues Kapitel im Milano Heidhof",
  lead: "Milano Heidhof steht seit vielen Jahren für gutes Essen, herzlichen Service und eine Küche, die verbindet.",
  paragraphs: [
    "Mit der Zeit wachsen nicht nur wir als Team, sondern auch unsere Ansprüche. Deshalb haben wir unser Restaurant grundlegend modernisiert – für einen Ort, der unsere Leidenschaft widerspiegelt: warm, stilvoll, zeitgemäß und trotzdem vertraut.",
    "Mehr Atmosphäre. Mehr Komfort. Mehr Erlebnis. Kombiniert mit der Qualität und Herzlichkeit, die ihr von uns kennt.",
  ],
  sign: "Euer Team vom Milano Heidhof",
  stats: [
    { value: 4.8, decimals: 1, suffix: "", label: "Gäste-Bewertung" },
    { value: 4, decimals: 0, suffix: "", label: "Küchen unter einem Dach" },
    { value: 120, decimals: 0, suffix: "+", label: "Gerichte auf der Karte" },
    { value: 6, decimals: 0, suffix: "", label: "Tage die Woche geöffnet" },
  ],
};

export const gallery = [
  { src: "/gallery/lava-cake.webp", alt: "Lava Cake mit Vanilleeis, Karamellsoße und Lotus Biscoff Crumbs" },
  { src: "/gallery/rumpsteak.webp", alt: "Rumpsteak mit hausgemachter Kräuterbutter" },
  { src: "/gallery/pfefferrahmschnitzel.webp", alt: "Pfefferrahmschnitzel mit Pommes Frites" },
  { src: "/gallery/samosa.webp", alt: "Samosa mit zwei Dips" },
  { src: "/gallery/pakora.webp", alt: "Pakora mit zwei Dips" },
  { src: "/gallery/cheesecake.webp", alt: "Cheesecake im Restaurant" },
];

export const reviews = [
  { name: "Mario K.", date: "05.10.2026", text: "Wir waren zum ersten Mal im Restaurant Milano Heidhof und werden mit Sicherheit wiederkommen. Es hat uns sehr gut gefallen und das Essen war ebenfalls sehr gut." },
  { name: "Elvira S.", date: "01.10.2026", text: "Erst skeptisch wegen der Speisekarte mit deutschen, italienischen, griechischen und indischen Gerichten. Das war unbegründet: frisch und lecker, Preise angemessen, Bedienung freundlich, Ambiente ansprechend." },
  { name: "Marion L.", date: "03.10.2026", text: "Lekker eten en zeer vriendelijk personeel." },
  { name: "Juta G.", date: "12.07.2026", text: "Das Essen war sehr lecker, der Service sehr freundlich, das Ambiente sehr angenehm und das Preis-Leistungs-Verhältnis stimmte. Wir kommen wieder!" },
  { name: "Patrick D.", date: "12.09.2026", text: "Super lekker gegeten, en hele fijne en goede bediening!" },
  { name: "Werner V.", date: "11.07.2026", text: "Das indische Essen mit Lammfleisch hat sehr lecker geschmeckt." },
  { name: "Math V.", date: "12.07.2026", text: "Was met mijn gezin hier. Verrassend lekker en vriendelijke en behulpzame bediening." },
  { name: "Gast", date: "22.05.2026", text: "Wir sind jedes Mal aufs Neue positiv überrascht. Nettes Team, leckeres Essen und nach der Renovierung richtig gemütlich!" },
];

export const services = [
  { icon: "terrace", title: "Beheizte Terrasse", text: "Draußen sitzen – auch wenn es kühler wird." },
  { icon: "party", title: "Private Feiern", text: "Geburtstage, Firmenessen und besondere Anlässe." },
  { icon: "rings", title: "Hochzeiten", text: "Empfänge mit Menü ganz nach euren Wünschen." },
  { icon: "catering", title: "Catering", text: "Unsere Küche kommt zu euch." },
  { icon: "delivery", title: "Lieferservice", text: "Herzogenrath und Umgebung, online bestellen." },
  { icon: "bag", title: "Takeaway", text: "Bestellen und frisch abholen." },
  { icon: "parking", title: "Parkplätze", text: "Direkt am Restaurant." },
  { icon: "wifi", title: "Free WiFi", text: "Kostenloses WLAN für alle Gäste." },
];

export const delivery = [
  { area: "Herzogenrath, Busch & Zopp", fee: 2, min: 12 },
  { area: "Kohlscheid, Kellersberg, Schaufenberg, Ofden, Bardenberg", fee: 2, min: 15 },
  { area: "Mariadorf, Boscheln", fee: 3, min: 20 },
  { area: "Kerkrade, Übach-Palenberg", fee: 3, min: 25 },
];

export const payments = ["Bar", "EC-Karte", "Kontaktlos", "Apple Pay", "Mastercard", "VISA", "Maestro"];

export const imprint = {
  lines: [
    "Restaurant Milano Heidhof GmbH",
    "Bierstraße 62, 52134 Herzogenrath",
    "Vertreten durch: Karundeep Singh",
    "Telefon: +49 2406 66 56 223",
    "E-Mail: Milano-heidhof@gmx.de",
    "Registergericht: Amtsgericht Aachen, HRB 27351",
    "Steuernummer: 202/5776/2007",
    "USt-IdNr.: DE365662398",
  ],
};
