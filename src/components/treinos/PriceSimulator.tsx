import { Link } from "react-router-dom";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { PACKS, eur, treinoPreco, type PackTipo } from "@/lib/treinos";

const PriceSimulator = () => {
  const [atletas, setAtletas] = useState(1);
  const [pack, setPack] = useState<PackTipo>("pack10");
  const r = treinoPreco(atletas, pack);
  const grupo = atletas > 1;

  return (
    <div className="grid lg:grid-cols-2 gap-6 bg-card border border-border rounded-2xl p-5 md:p-8">
      <div className="space-y-6">
        <div>
          <p className="font-heading uppercase tracking-wider text-sm text-muted-foreground mb-3">Número de atletas</p>
          <div className="grid grid-cols-5 gap-2" role="radiogroup" aria-label="Número de atletas">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} type="button" role="radio" aria-checked={atletas === n} onClick={() => setAtletas(n)}
                className={`h-12 rounded-lg border font-heading font-bold text-lg transition-colors ${atletas === n ? "bg-gradient-gold text-primary-foreground border-primary" : "border-border text-foreground hover:border-primary/60"}`}>
                {n}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="font-heading uppercase tracking-wider text-sm text-muted-foreground mb-3">Modalidade de compra</p>
          <div className="grid gap-2" role="radiogroup" aria-label="Modalidade de compra">
            {PACKS.map((p) => (
              <button key={p.value} type="button" role="radio" aria-checked={pack === p.value} onClick={() => setPack(p.value)}
                className={`flex items-center justify-between rounded-lg border px-4 py-3 text-left transition-colors ${pack === p.value ? "border-primary bg-primary/10" : "border-border hover:border-primary/60"}`}>
                <span className="font-heading font-semibold uppercase tracking-wide text-foreground">{p.label}</span>
                {p.desconto > 0 && <span className="text-xs font-bold text-primary">-{p.desconto * 100}%</span>}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-primary/30 bg-secondary p-5 md:p-6 flex flex-col">
        <p className="font-heading font-semibold uppercase tracking-wider text-foreground">
          {grupo ? `Treino em grupo — ${atletas} atletas` : "Treino individual — 1 atleta"}
        </p>
        <p className="text-sm text-muted-foreground mt-1">
          Total {grupo ? `do grupo completo (${atletas} atletas)` : "do atleta"} · {r.sessoes} {r.sessoes === 1 ? "sessão" : "sessões"}
        </p>
        <div className="flex items-baseline gap-3 mt-1 flex-wrap">
          <span className="font-heading font-bold text-5xl text-gradient-gold" data-testid="sim-total">{eur(r.total)}</span>
          {r.poupanca > 0 && <span className="text-lg text-muted-foreground line-through">{eur(r.original)}</span>}
        </div>
        {grupo && <p className="text-xs text-muted-foreground mt-1">Valor para o grupo completo, não por atleta.</p>}
        <dl className="mt-5 space-y-2 text-sm">
          {grupo && <div className="flex justify-between"><dt className="text-muted-foreground">Total por atleta</dt><dd className="font-semibold text-foreground">{eur(r.porAtleta)}</dd></div>}
          <div className="flex justify-between"><dt className="text-muted-foreground">Por atleta / sessão</dt><dd className="font-semibold text-foreground">{eur(r.porAtletaSessao)}</dd></div>
          {r.poupanca > 0 && <div className="flex justify-between"><dt className="text-muted-foreground">Poupança com o pack</dt><dd className="font-semibold text-primary">{eur(r.poupanca)}</dd></div>}
        </dl>
        <Link to={`/treinos-individuais?atletas=${atletas}&pack=${pack}#questionario`}
          className="mt-6 inline-flex items-center justify-center gap-2 bg-gradient-gold text-primary-foreground px-6 py-4 rounded-lg font-heading font-bold uppercase tracking-wider hover:opacity-90 transition-opacity">
          Quero treinar <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};
export default PriceSimulator;
