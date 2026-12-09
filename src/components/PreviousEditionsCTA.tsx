import { ArrowRight, History } from "lucide-react";
import { Link } from "react-router-dom";
import AnimateOnScroll from "./AnimateOnScroll";

const PreviousEditionsCTA = () => (
  <section className="py-16 md:py-20 bg-background">
    <div className="container mx-auto px-4">
      <AnimateOnScroll>
        <div className="max-w-4xl mx-auto rounded-2xl border border-primary/20 bg-card p-7 md:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div>
            <span className="inline-flex items-center gap-2 text-primary font-heading font-semibold uppercase tracking-[0.18em] text-xs mb-3">
              <History className="w-4 h-4" /> Histórico ProTopo
            </span>
            <h2 className="font-heading font-bold text-2xl md:text-3xl text-foreground mb-2">
              Edições anteriores dos <span className="text-gradient-gold">Footcamps</span>
            </h2>
            <p className="text-muted-foreground max-w-xl">
              Revisitamos os momentos, as fotografias e os testemunhos das edições de Verão e Outono de 2026.
            </p>
          </div>
          <Link
            to="/edicoes-anteriores"
            className="group inline-flex shrink-0 items-center justify-center gap-2 border border-primary/40 text-foreground px-7 py-3.5 rounded-lg font-heading font-bold uppercase tracking-wider hover:bg-primary/10 hover:border-primary transition-all"
          >
            Ver edições
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </AnimateOnScroll>
    </div>
  </section>
);

export default PreviousEditionsCTA;
