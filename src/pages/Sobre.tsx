import { useEffect } from "react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import TeamSection from "@/components/TeamSection";
import StorySection from "@/components/StorySection";

import heroImg from "@/assets/hero-sobre-desktop-wide.jpg";
import heroImgMobile from "@/assets/hero-sobre-mobile.jpg";

const Sobre = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Sobre Nós | ProTopo Academy"
        description="Conhece a equipa da ProTopo Academy e o acompanhamento personalizado nos treinos individuais e em pequenos grupos de até 5 atletas."
        ogTitle="Sobre a ProTopo Academy"
        ogDescription="Uma equipa dedicada ao desenvolvimento técnico, físico e à evolução de cada atleta."
        ogImage="/og/sobre.png"
        path="/sobre"
      />
      <Navbar />
      <PageHero
        title="Sobre a"
        highlight="ProTopo Academy"
        subtitle="Conhece a equipa e a missão que move cada treino: ajudar atletas a chegar mais longe."
        image={heroImg}
        imageMobile={heroImgMobile}
        objectPositionStyle="50% 50%"
      />
      <TeamSection />
      <StorySection />
      <Footer />
    </div>
  );
};

export default Sobre;
