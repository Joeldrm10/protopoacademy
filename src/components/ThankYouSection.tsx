import { ArrowRight, Heart } from "lucide-react";
import { Link } from "react-router-dom";
import AnimateOnScroll from "./AnimateOnScroll";

const ThankYouSection = () => {
  return (
    <section className="py-20 md:py-24 bg-secondary relative overflow-hidden">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="container mx-auto px-4 relative z-10">
        <AnimateOnScroll>
          <div className="max-w-3xl mx-auto text-center bg-card border border-primary/20 rounded-2xl p-8 md:p-12">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-primary/10 border border-primary/20 mb-6">
              <Heart className="w-7 h-7 text-primary" />
            </div>
            <span className="block text-primary font-heading font-semibold uppercase tracking-[0.25em] text-xs mb-4">
              Edições anteriores · Footcamp Verão 2026
            </span>
            <h2 className="font-heading font-bold text-3xl md:text-5xl mb-4 text-foreground">
              Obrigado a todos os <span className="text-gradient-gold">atletas!</span>
            </h2>
            <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-2xl mx-auto mb-8">
              O ProTopo Footcamp Verão 2026 chegou ao fim. Obrigado a todos os atletas, famílias e
              equipa técnica que fizeram parte desta edição.
            </p>
            <Link
              to="/galeria"
              className="group inline-flex items-center justify-center gap-2 border border-primary/40 text-foreground w-full sm:w-auto px-8 py-4 rounded-lg font-heading font-bold text-base uppercase tracking-wider hover:bg-primary/10 transition-all"
            >
              Ver fotografias
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default ThankYouSection;
