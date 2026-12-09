import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import AboutSection from "@/components/AboutSection";
import VideoSection from "@/components/VideoSection";
import ServicesSection from "@/components/ServicesSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import GalleryCTA from "@/components/GalleryCTA";
import EducacaoCTA from "@/components/EducacaoCTA";
import PreviousEditionsCTA from "@/components/PreviousEditionsCTA";
import FinalCTA from "@/components/FinalCTA";
import Footer from "@/components/Footer";

const Index = () => {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.replace("#", "");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, [location]);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Treinos Individuais e em Pequenos Grupos | ProTopo Academy"
        description="Treinos personalizados de futebol em Ourém: individuais ou em pequenos grupos de até 5 atletas, com foco no desenvolvimento técnico, físico e na tomada de decisão."
        ogTitle="Eleva o teu jogo ao próximo nível | ProTopo Academy"
        ogDescription="Treinos individuais e em pequenos grupos de até 5 atletas, adaptados às necessidades e aos objetivos de cada jogador."
        ogImage="/og-image.jpg"
        path="/"
      />
      <Navbar />
      <main>
        <HeroSection />
        <ServicesSection />
        <VideoSection
          badge="Treinos personalizados ProTopo"
          title={<>Trabalho, exigência e <span className="text-gradient-gold">evolução.</span></>}
          description="Vê o acompanhamento e a intensidade dos treinos ProTopo, com exercícios adaptados aos objetivos de cada atleta."
        />
        <AboutSection />
        <TestimonialsSection />
        <PreviousEditionsCTA />
        <GalleryCTA />
        <EducacaoCTA />
        <FinalCTA />
      </main>
      <Footer />
    </div>
  );
};

export default Index;
