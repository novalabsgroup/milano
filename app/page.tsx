import Providers from "@/components/Providers";
import Preloader from "@/components/Preloader";
import Cursor from "@/components/Cursor";
import Nav from "@/components/Nav";
import Hero from "@/components/Hero";
import Marquee from "@/components/Marquee";
import Kitchens from "@/components/Kitchens";
import Signatures from "@/components/Signatures";
import Deals from "@/components/Deals";
import Menu from "@/components/Menu";
import Story from "@/components/Story";
import { Gallery, Reviews } from "@/components/Gallery";
import Services from "@/components/Services";
import Visit from "@/components/Visit";
import Footer from "@/components/Footer";
import { CartDrawer, CartToast, ProductDialog } from "@/components/Cart";

export default function Home() {
  return (
    <Providers>
      <Preloader />
      <Cursor />
      <Nav />
      <main>
        <Hero />
        <Marquee />
        <Kitchens />
        <Signatures />
        <Deals />
        <Menu />
        <Story />
        <Gallery />
        <Reviews />
        <Services />
        <Visit />
      </main>
      <Footer />
      <ProductDialog />
      <CartDrawer />
      <CartToast />
    </Providers>
  );
}
