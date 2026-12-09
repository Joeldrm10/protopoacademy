import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import AnimateOnScroll from "./AnimateOnScroll";

const SignupCTA = () => {
  return (
    <section className="py-24 bg-background relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,hsl(var(--gold)/0.06)_0%,transparent_70%)] pointer-events-none" />
      <div className="container mx-auto px-4 relative z-10">
        <AnimateOnScroll>
          <div className="max-w-2xl mx-auto text-center">
            <h2 className="text-headline mb-4 text-foreground">
              Eleva o teu jogo com{" "}
              <span className="text-gradient-gold">treinos personalizados</span>
            </h2>
            <p className="text-body text-muted-foreground mb-10 max-w-xl mx-auto">
              Treinos individuais ou em pequenos grupos de até 5 atletas, adaptados aos teus objetivos.
            </p>
            <Link
              to="/treinos-individuais#questionario"
              className="group inline-flex items-center gap-3 bg-gradient-gold text-primary-foreground px-12 py-5 rounded-xl font-heading font-bold text-lg uppercase tracking-wider hover:opacity-90 hover:scale-[1.02] transition-all duration-300 shadow-xl hover:shadow-2xl"
            >
              Marcar treino
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </AnimateOnScroll>
      </div>
    </section>
  );
};

export default SignupCTA;
