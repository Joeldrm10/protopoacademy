import { User, Users, CheckCircle, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import AnimateOnScroll from "./AnimateOnScroll";

const services = [
  {
    icon: User,
    title: "Treino individual",
    atletas: 1,
    participants: "1 atleta",
    description: "Acompanhamento personalizado, direcionado para as necessidades, características e objetivos de cada atleta.",
    benefits: [
      "Desenvolvimento técnico e físico",
      "Atenção exclusiva do treinador",
      "Treino adaptado aos objetivos do atleta",
      "Acompanhamento próximo da evolução",
    ],
    featured: true,
  },
  {
    icon: Users,
    title: "Treino em pequenos grupos",
    atletas: 2,
    participants: "2 a 5 atletas",
    description: "Sessões de 2 a 5 atletas, que permitem trabalhar competências individuais num contexto de interação, oposição e tomada de decisão.",
    benefits: [
      "Grupos reduzidos até 5 atletas",
      "Interação, oposição e decisão",
      "Desenvolvimento técnico e físico",
      "Acompanhamento personalizado",
    ],
    featured: false,
  },
];

const ServicesSection = () => {
  return (
    <section id="servicos" className="py-28 bg-secondary relative overflow-hidden">
      {/* Glow */}
      <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-primary/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        <AnimateOnScroll className="text-center mb-16">
          <span className="inline-block bg-primary/10 border border-primary/20 text-primary px-4 py-1.5 rounded-full text-label mb-6">
            Serviços
          </span>
          <h2 className="text-headline mb-4">
            Os nossos <span className="text-gradient-gold">treinos</span>
          </h2>
          <p className="text-body text-muted-foreground max-w-2xl mx-auto">
            Escolhe entre acompanhamento individual ou sessões em pequenos grupos, sempre com foco nos objetivos e na evolução de cada atleta.
          </p>
        </AnimateOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 max-w-5xl mx-auto">
          {services.map((service, i) => (
            <AnimateOnScroll key={service.title} delay={i * 150}>
              <div
                onMouseMove={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = (e.clientX - rect.left) / rect.width - 0.5;
                  const y = (e.clientY - rect.top) / rect.height - 0.5;
                  e.currentTarget.style.transform = `perspective(800px) rotateY(${x * 10}deg) rotateX(${-y * 10}deg) translateZ(8px)`;
                  e.currentTarget.style.transition = "transform 0.1s ease";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = "perspective(800px) rotateY(0deg) rotateX(0deg) translateZ(0px)";
                  e.currentTarget.style.transition = "transform 0.4s ease";
                }}
                className={`relative rounded-2xl border p-6 md:p-10 h-full flex flex-col transition-all duration-300 group hover:shadow-2xl will-change-transform ${
                  service.featured
                    ? "border-primary/40 bg-card shadow-[0_0_40px_hsl(var(--gold)/0.08)]"
                    : "border-border bg-card hover:border-primary/30"
                }`}
              >
                {service.featured && (
                  <span className="absolute -top-3 left-8 bg-gradient-gold text-primary-foreground px-4 py-1 rounded-full text-xs font-heading font-bold uppercase tracking-wider">
                    Mais popular
                  </span>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                  <div className="flex items-center gap-4">
                    <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${
                      service.featured ? "bg-primary/20" : "bg-primary/10"
                    }`}>
                      <service.icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="font-heading font-bold text-2xl text-foreground">{service.title}</h3>
                  </div>
                  <span className="flex-shrink-0 inline-flex items-center gap-1.5 bg-primary/10 border border-primary/30 text-primary px-3 py-1 rounded-full font-heading font-semibold uppercase tracking-wider text-[10px] md:text-xs">
                    <Users className="w-3 h-3 md:w-3.5 md:h-3.5" />
                    6–16 anos
                  </span>
                </div>

                <div className="flex items-baseline gap-2 mb-4">
                  <service.icon className="w-5 h-5 text-primary" />
                  <span className="font-heading font-bold text-xl text-primary">{service.participants}</span>
                </div>

                <p className="text-muted-foreground text-base leading-relaxed mb-8">
                  {service.description}
                </p>

                <ul className="space-y-3 mb-10 flex-1">
                  {service.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-start gap-3">
                      <CheckCircle className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-foreground text-sm">{benefit}</span>
                    </li>
                  ))}
                </ul>

                <Link
                  to={`/treinos-individuais?atletas=${service.atletas}#questionario`}
                  className={`group/btn inline-flex items-center justify-center gap-2 w-full py-4 rounded-lg font-heading font-bold uppercase tracking-wider transition-all duration-300 text-base ${
                    service.featured
                      ? "bg-gradient-gold text-primary-foreground hover:opacity-90 shadow-lg"
                      : "border-2 border-primary text-primary hover:bg-primary hover:text-primary-foreground"
                  }`}
                >
                  Marcar treino
                  <ArrowRight className="w-4 h-4 group-hover/btn:translate-x-1 transition-transform" />
                </Link>
              </div>
            </AnimateOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ServicesSection;
