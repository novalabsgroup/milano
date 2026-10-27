import type { Metadata, Viewport } from "next";
import { League_Spartan, Cormorant_Garamond, Manrope } from "next/font/google";
import { hours, site } from "@/data/site";
import { fmtTime } from "@/lib/time";
import "./globals.css";

// Fonts are self-hosted by next/font, so no visitor data goes to Google (DSGVO).
const display = League_Spartan({ subsets: ["latin"], weight: ["500", "700", "800", "900"], variable: "--font-display", display: "swap" });
const serif = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["italic", "normal"], variable: "--font-serif", display: "swap" });
const body = Manrope({ subsets: ["latin"], weight: ["300", "400", "500", "600", "700"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: "Milano Heidhof | Restaurant in Herzogenrath – Pizza, Schnitzel, Gyros & Curry",
  description:
    "Restaurant Milano Heidhof in Herzogenrath: italienische, deutsche, griechische und indische Küche unter einem Dach. Tisch reservieren, Speisekarte ansehen oder online bestellen.",
  keywords: ["Restaurant Herzogenrath", "Milano Heidhof", "Pizza Herzogenrath", "Schnitzel", "Gyros", "Indisch", "Lieferservice Herzogenrath"],
  openGraph: {
    title: "Milano Heidhof – Vier Küchen. Ein Tisch.",
    description: "Pizza, Pasta, Schnitzel, Gyros und indische Currys in Herzogenrath. Jetzt Tisch reservieren.",
    images: ["/img/hero.webp"],
    locale: "de_DE",
    type: "website",
  },
  icons: { icon: "/brand/icon.png", apple: "/brand/icon.png" },
};

export const viewport: Viewport = { themeColor: "#0d0c0a", width: "device-width", initialScale: 1 };

const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Restaurant",
  name: "Restaurant Milano Heidhof",
  image: "/img/hero.webp",
  servesCuisine: ["Italienisch", "Deutsch", "Griechisch", "Indisch"],
  priceRange: "€€",
  telephone: site.phoneTel,
  email: site.email,
  address: { "@type": "PostalAddress", streetAddress: site.street, postalCode: "52134", addressLocality: "Herzogenrath", addressCountry: "DE" },
  acceptsReservations: site.reserveUrl,
  aggregateRating: { "@type": "AggregateRating", ratingValue: site.rating, bestRating: 5 },
  openingHoursSpecification: hours.flatMap((h, i) =>
    h.slots.map(([a, b]) => ({ "@type": "OpeningHoursSpecification", dayOfWeek: days[i], opens: fmtTime(a), closes: fmtTime(b) })),
  ),
  sameAs: Object.values(site.social),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="de" className={`${display.variable} ${serif.variable} ${body.variable}`}>
      <body>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        {children}
      </body>
    </html>
  );
}
