import { useLayoutEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Clock, Target, TrendingUp, Users, Package } from "lucide-react";
import SEO from "@/components/SEO";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AnimateOnScroll from "@/components/AnimateOnScroll";
import PriceSimulator from "@/components/treinos/PriceSimulator";
import TreinoRequestForm from "@/components/treinos/TreinoRequestForm";
import ServicesSection from "@/components/ServicesSection";

const features = [
  { icon: Clock, title: "60 minutos", text: "Sessões focadas e intensas." },
  { icon: Users, title: "Até 5 atletas", text: "Individual ou em pequenos grupos." },
  { icon: Target, title: "À medida", text: "Adaptado à idade, posição e objetivos." },
  { icon: TrendingUp, title: "Acompanhamento", text: "Evolução seguida de perto." },
  { icon: Package, title: "Uma sessão ou packs", text: "Escolhe uma sessão ou packs de 5 e 10 treinos." },
];

const TreinosIndividuais = () => {
  const location = useLocation();

  useLayoutEffect(() => {
    if (!location.hash) { window.scrollTo(0, 0); return; }
    const id = location.hash.slice(1);
    let tries = 0, stopped = false;
    const stop = () => { stopped = true; };
    const align = () => {
      const el = document.getElementById(id);
      if (stopped || !el) return;
      const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-offset")) || 88;
      window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset - 12, behavior: "auto" });
    };
    const timer = window.setInterval(() => { align(); if (++tries > 15) window.clearInterval(timer); }, 100);
    align();
    const evs = ["wheel", "touchstart", "pointerdown", "keydown"];
    evs.forEach((e) => window.addEventListener(e, stop, { passive: true, once: true }));
    return () => { window.clearInterval(timer); evs.forEach((e) => window.removeEventListener(e, stop)); };
  }, [location.hash, location.search, location.key]);

  return (
    <div className="min-h-screen bg-background">
      <SEO title="Treinos Individuais e em Pequenos Grupos | ProTopo Academy" description="Treinos personalizados de futebol em Ourém para 1 atleta ou grupos de 2 a 5 atletas. Sessões de 60 minutos, uma sessão ou packs de 5 e 10 treinos." ogTitle="Treinos personalizados para elevar o teu jogo" ogDescription="Desenvolvimento técnico, físico, tomada de decisão e acompanhamento personalizado para cada atleta." path="/treinos-individuais" />
      <Navbar />
      <main>
        <section className="pt-28 md:pt-36 pb-14 bg-secondary relative overflow-hidden">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-primary/10 rounded-full blur-[120px] pointer-events-none" />
          <div className="container mx-auto px-4 text-center relative">
            <h1 className="font-heading font-bold uppercase tracking-wider text-4xl md:text-6xl text-foreground">Treinos <span className="text-gradient-gold">Personalizados</span></h1>
            <p className="mt-4 text-lg md:text-xl text-foreground/90 font-heading">Individuais ou em pequenos grupos de até 5 atletas.</p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="#questionario" className="inline-flex items-center justify-center gap-2 bg-gradient-gold text-primary-foreground px-8 py-4 rounded-lg font-heading font-bold uppercase tracking-wider">Marcar treino <ArrowRight className="w-4 h-4" /></Link>
              <Link to="#precos" className="inline-flex items-center justify-center gap-2 border border-primary/40 text-foreground px-8 py-4 rounded-lg font-heading font-bold uppercase tracking-wider hover:bg-primary/10">Consultar preços</Link>
            </div>
          </div>
        </section>

        <ServicesSection />

        <section className="py-14 container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {features.map((f, i) => (
              <AnimateOnScroll key={f.title} delay={i * 60} className={i === 4 ? "col-span-2 md:col-span-1" : ""}>
                <div className="h-full text-center p-4">
                  <f.icon className="w-8 h-8 text-primary mx-auto mb-3" />
                  <h3 className="font-heading font-bold uppercase tracking-wide text-foreground">{f.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{f.text}</p>
                </div>
              </AnimateOnScroll>
            ))}
          </div>
        </section>

        <section id="precos" className="py-14 bg-secondary scroll-mt-24">
          <div className="container mx-auto px-4 max-w-5xl">
            <h2 className="font-heading font-bold uppercase tracking-wider text-3xl md:text-4xl text-center text-foreground mb-2">Simula o teu <span className="text-gradient-gold">preço</span></h2>
            <p className="text-center text-muted-foreground mb-8">Os descontos dos packs aplicam-se ao valor total dos treinos.</p>
            <PriceSimulator />
          </div>
        </section>

        <section className="py-14">
          <div className="container mx-auto px-4 max-w-3xl">
            <div id="questionario" className="bg-card border border-border rounded-2xl p-5 md:p-10">
              <h2 className="font-heading font-bold uppercase tracking-wider text-3xl md:text-4xl text-foreground">Começa a tua <span className="text-gradient-gold">evolução</span></h2>
              <p className="text-muted-foreground mt-3 mb-8">Preenche o questionário para conhecermos melhor o atleta e prepararmos um treino adaptado aos seus objetivos. A nossa equipa entrará em contacto para combinar a disponibilidade.</p>
              <TreinoRequestForm />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
};
export default TreinosIndividuais;
