import { useEffect } from "react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import FootcampHighlight from "@/components/FootcampHighlight";
import ThankYouSection from "@/components/ThankYouSection";
import TestimonialsSection from "@/components/TestimonialsSection";
import GalleryCTA from "@/components/GalleryCTA";
import heroImg from "@/assets/hero-footcamp-desktop-wide.jpg";
import heroImgMobile from "@/assets/hero-footcamp-mobile.jpg";

const EdicoesAnteriores = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Edições Anteriores dos Footcamps | ProTopo Academy"
        description="Revê os Footcamps ProTopo de Verão e Outono de 2026: informações das edições concluídas, fotografias e testemunhos de atletas e famílias."
        ogTitle="A história dos Footcamps ProTopo"
        ogDescription="Momentos, fotografias e testemunhos das edições anteriores dos Footcamps ProTopo."
        ogImage="/og/footcamp.jpg"
        path="/edicoes-anteriores"
      />
      <Navbar />
      <main>
        <PageHero
          title="Edições"
          highlight="anteriores"
          subtitle="O historial dos Footcamps ProTopo continua aqui: duas edições de 2026, muitos momentos partilhados e a evolução de todos os atletas."
          image={heroImg}
          imageMobile={heroImgMobile}
          objectPositionStyle="50% 45%"
        />
        <FootcampHighlight />
        <ThankYouSection />
        <TestimonialsSection />
        <GalleryCTA />
      </main>
      <Footer />
    </div>
  );
};

export default EdicoesAnteriores;
