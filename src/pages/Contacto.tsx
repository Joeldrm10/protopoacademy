import { useEffect } from "react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import PageHero from "@/components/PageHero";
import LocationSection from "@/components/LocationSection";
import DirectContactSection from "@/components/DirectContactSection";
import heroImg from "@/assets/hero-contacto-desktop-wide.jpg";
import heroImgMobile from "@/assets/hero-contacto-mobile.jpg";

const Contacto = () => {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <SEO
        title="Contacto | ProTopo Academy"
        description="Contacta a ProTopo Academy e marca um treino individual ou em pequeno grupo de até 5 atletas. Resposta via WhatsApp."
        ogTitle="Marca o teu treino | ProTopo Academy"
        ogDescription="Confirma disponibilidade e esclarece dúvidas sobre os treinos personalizados."
        ogImage="/og/contacto.jpg"
        path="/contacto"
      />
      <Navbar />
      <PageHero
        title="Fala"
        highlight="connosco"
        subtitle="Tira dúvidas, confirma disponibilidade e recebe todas as informações sobre os treinos individuais e em pequenos grupos."
        image={heroImg}
        imageMobile={heroImgMobile}
        objectPositionStyle="50% 50%"
      />
      <DirectContactSection />
      <LocationSection />
      <Footer />
    </div>
  );
};

export default Contacto;
