import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { WhatsAppButton } from "@/components/whatsapp-button";
import { ParallaxHero } from "@/components/ui/parallax-hero";
import { ScrollExpansion } from "@/components/ui/scroll-expansion";
import { Manifesto } from "@/components/sections/manifesto";
import { Services } from "@/components/sections/services";
import { TechStack } from "@/components/sections/tech-stack";
import { Process } from "@/components/sections/process";
import { Showcase } from "@/components/sections/showcase";
import { Quote } from "@/components/sections/quote";

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main>
        <ParallaxHero />
        <Manifesto />

        <ScrollExpansion
          src="/media/clouds.mp4"
          poster="/media/clouds-poster.webp"
          label="Bulutların üzerinde alacakaranlık dağ manzarası"
          techTag="ScrollTrigger pin + scrub · width/height tween"
        />

        <Services />
        <TechStack />
        <Process />
        <Showcase />
        <Quote />
      </main>

      <SiteFooter />
      <WhatsAppButton />
    </>
  );
}
