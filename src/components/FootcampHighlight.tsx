import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import footcampHero from "@/assets/footcamp-hero.jpg";
import AnimateOnScroll from "./AnimateOnScroll";

const highlights = [
  { icon: "☀️", label: "Verão 2026 · Concluído" },
  { icon: "🍂", label: "Outono 2026 · Concluído" },
  { icon: "⚽", label: "Atletas dos 6 aos 16 anos" },
  { icon: "📸", label: "Fotografias e testemunhos" },
];

const FootcampHighlight = () => (
  <section className="relative py-20 md:py-24 overflow-hidden bg-background">
    <div className="container mx-auto px-4">
      <div className="group relative max-w-6xl mx-auto rounded-3xl overflow-hidden border border-primary/20 shadow-2xl">
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={footcampHero}
            alt="Atletas e equipa técnica numa edição anterior do ProTopo Footcamp"
            loading="lazy"
            className="w-full h-full object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-105"
            style={{ objectPosition: "50% 35%" }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/55 to-black/20" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent" />
        </div>

        <div className="relative z-10 px-6 py-16 md:px-16 md:py-28 max-w-2xl">
          <AnimateOnScroll>
            <span className="inline-flex items-center gap-2 bg-primary text-primary-foreground px-4 py-1.5 rounded-full font-heading font-bold uppercase tracking-[0.2em] text-xs mb-6 shadow-lg">
              Histórico · Edições concluídas
            </span>
            <h2 className="font-heading font-black text-4xl md:text-6xl leading-[0.95] mb-4">
              ProTopo
              <span className="block text-gradient-gold">Footcamps</span>
            </h2>
            <p className="text-foreground/90 text-lg md:text-xl mb-6 font-body leading-relaxed">
              As edições de <span className="text-primary font-bold">Verão e Outono de 2026</span> terminaram. Consulta o programa e os conteúdos da última edição, preservados como histórico.
            </p>
            <div className="flex flex-wrap gap-2 mb-8">
              {highlights.map((h) => (
                <span key={h.label} className="inline-flex items-center gap-1.5 bg-white/5 backdrop-blur-sm border border-primary/30 text-foreground px-3 py-1.5 rounded-full text-xs md:text-sm font-body font-medium">
                  <span aria-hidden>{h.icon}</span>
                  {h.label}
                </span>
              ))}
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <Link
                to="/footcamp"
                className="group/btn inline-flex items-center justify-center gap-3 bg-gradient-gold text-primary-foreground px-8 py-4 rounded-lg font-heading font-bold uppercase tracking-wider hover:opacity-90 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                Ver edição de Outono
                <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/galeria"
                className="inline-flex items-center justify-center gap-2 border border-primary/40 text-foreground px-8 py-4 rounded-lg font-heading font-bold uppercase tracking-wider hover:bg-primary/10 hover:border-primary transition-all duration-300"
              >
                Ver fotografias
              </Link>
            </div>
          </AnimateOnScroll>
        </div>
      </div>
    </div>
  </section>
);

export default FootcampHighlight;
