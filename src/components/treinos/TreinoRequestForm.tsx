import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, Loader2, MessageCircle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { DIAS, OBJETIVOS, PACKS, PACK_LABEL, POSICOES, buildTreinoWhatsAppMessage, eur, idade, treinoPreco, type PackTipo } from "@/lib/treinos";
import { WHATSAPP_NUMBER_EXPORT } from "@/lib/constants";

const Section = ({ n, title, children }: { n: number; title: string; children: ReactNode }) => (
  <fieldset className="border-t border-border pt-6 first:border-0 first:pt-0">
    <legend className="flex items-center gap-3 mb-4">
      <span className="w-8 h-8 rounded-full bg-primary/15 text-primary font-heading font-bold flex items-center justify-center">{n}</span>
      <span className="font-heading font-bold uppercase tracking-wider text-foreground">{title}</span>
    </legend>
    {children}
  </fieldset>
);

const Chip = ({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) => (
  <button type="button" aria-pressed={active} onClick={onClick}
    className={`px-3 py-2 rounded-lg border text-sm transition-colors text-left ${active ? "border-primary bg-primary/15 text-foreground" : "border-border text-muted-foreground hover:border-primary/50"}`}>
    {children}
  </button>
);

const toggle = (list: string[], v: string) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v]);

const TreinoRequestForm = () => {
  const [params] = useSearchParams();
  const initAtletas = Number(params.get("atletas"));
  const initPack = params.get("pack") as PackTipo | null;
  const [f, setF] = useState({ nome: "", nascimento: "", encarregado: "", telemovel: "", email: "", clube: "", dispNotas: "", objetivosTexto: "" });
  const [posicoes, setPosicoes] = useState<string[]>([]);
  const [dias, setDias] = useState<Record<string, string>>({});
  const [objetivos, setObjetivos] = useState<string[]>([]);
  const [atletas, setAtletas] = useState<string>(initAtletas >= 1 && initAtletas <= 5 ? String(initAtletas) : "");
  const [grupo, setGrupo] = useState<string>("");
  const [pack, setPack] = useState<string>(initPack && PACKS.some((p) => p.value === initPack) ? initPack : "");
  const [privacidade, setPrivacidade] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [whatsappUrl, setWhatsappUrl] = useState("");
  const submittingRef = useRef(false);

  useEffect(() => {
    if (initAtletas >= 1 && initAtletas <= 5) setAtletas(String(initAtletas));
    if (initPack && PACKS.some((p) => p.value === initPack)) setPack(initPack);
  }, [initAtletas, initPack]);

  useEffect(() => {
    if (done) requestAnimationFrame(() => document.getElementById("treino-pedido-sucesso")?.scrollIntoView({ behavior: "auto", block: "center" }));
  }, [done]);

  const menor = f.nascimento ? idade(f.nascimento) < 18 : true;
  const n = Number(atletas);
  const preco = useMemo(() => (n >= 1 && n <= 5 && PACKS.some((p) => p.value === pack) ? treinoPreco(n, pack as PackTipo) : null), [n, pack]);
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });

  const validate = () => {
    const e: Record<string, string> = {};
    if (f.nome.trim().length < 2) e.nome = "Indica o nome completo do atleta.";
    if (!f.nascimento || new Date(f.nascimento) > new Date()) e.nascimento = "Indica uma data de nascimento válida.";
    if (menor && f.encarregado.trim().length < 2) e.encarregado = "Obrigatório para atletas menores de idade.";
    if (!/^\+?[\d\s]{9,20}$/.test(f.telemovel.trim())) e.telemovel = "Indica um número de telemóvel válido.";
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) e.email = "Email inválido.";
    if (!privacidade) e.privacidade = "É necessário confirmar a leitura da Política de Privacidade.";
    setErrors(e);
    return e;
  };

  const submit = async (ev: React.FormEvent) => {
    ev.preventDefault();
    if (submittingRef.current || sending || done) return;
    const e = validate();
    if (Object.keys(e).length) {
      document.getElementById(`tf-${Object.keys(e)[0]}`)?.focus();
      return;
    }
    submittingRef.current = true;
    setSending(true);
    setSubmitError("");
    const whatsappWindow = window.open("about:blank", "_blank");
    const disponibilidade = DIAS.filter((d) => d in dias).map((d) => ({ dia: d, horario: dias[d].trim() }));
    try {
      const { error } = await supabase.from("treino_pedidos").insert({
        nome_atleta: f.nome.trim(),
        data_nascimento: f.nascimento,
        encarregado: f.encarregado.trim() || null,
        telemovel: f.telemovel.trim(),
        email: f.email.trim() || null,
        clube: f.clube.trim() || null,
        posicoes,
        disponibilidade,
        disponibilidade_notas: f.dispNotas.trim() || null,
        objetivos,
        objetivos_texto: f.objetivosTexto.trim() || null,
        atletas: n >= 1 && n <= 5 ? n : null,
        grupo_formado: n > 1 && grupo ? grupo : null,
        pack: PACKS.some((p) => p.value === pack) ? pack : null,
        privacidade: true,
      });
      if (error) {
        whatsappWindow?.close();
        setSubmitError("Não foi possível guardar o pedido. Verifica os dados e tenta novamente.");
        return;
      }
      const message = buildTreinoWhatsAppMessage({
        nome: f.nome.trim(), nascimento: f.nascimento, encarregado: f.encarregado.trim(), telemovel: f.telemovel.trim(),
        email: f.email.trim(), clube: f.clube.trim(), posicoes, disponibilidade, disponibilidadeNotas: f.dispNotas.trim(),
        objetivos, objetivosTexto: f.objetivosTexto.trim(), atletas: n >= 1 && n <= 5 ? n : null,
        grupo: n > 1 ? grupo : "", pack: PACKS.some((p) => p.value === pack) ? pack as PackTipo : null,
      });
      const url = `https://wa.me/${WHATSAPP_NUMBER_EXPORT}?text=${encodeURIComponent(message)}`;
      setWhatsappUrl(url);
      setDone(true);
      if (whatsappWindow && !whatsappWindow.closed) {
        try { whatsappWindow.location.href = url; } catch { whatsappWindow.close(); }
      }
    } catch {
      whatsappWindow?.close();
      setSubmitError("Não foi possível guardar o pedido. Verifica a ligação e tenta novamente.");
    } finally {
      submittingRef.current = false;
      setSending(false);
    }
  };

  if (done) {
    return (
      <div id="treino-pedido-sucesso" className="text-center py-10" role="status">
        <CheckCircle2 className="w-14 h-14 text-primary mx-auto mb-4" />
        <h3 className="font-heading font-bold text-2xl md:text-3xl text-foreground mb-3">Pedido de treino registado!</h3>
        <p className="text-muted-foreground max-w-lg mx-auto">O pedido foi guardado. O WhatsApp foi aberto com a mensagem pronta; confirma o envio para a nossa equipa.</p>
        {whatsappUrl && <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center justify-center gap-2 bg-gradient-gold text-primary-foreground px-6 py-3 rounded-lg font-heading font-bold uppercase tracking-wider"><MessageCircle className="w-5 h-5" />Abrir mensagem no WhatsApp</a>}
      </div>
    );
  }

  const err = (k: string) => errors[k] && <p className="text-sm text-destructive mt-1">{errors[k]}</p>;

  return (
    <form onSubmit={submit} noValidate className="space-y-8">
      <Section n={1} title="Dados do atleta">
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2"><Label htmlFor="tf-nome">Nome completo do atleta *</Label><Input id="tf-nome" value={f.nome} onChange={set("nome")} maxLength={120} autoComplete="name" />{err("nome")}</div>
          <div><Label htmlFor="tf-nascimento">Data de nascimento *</Label><Input id="tf-nascimento" type="date" value={f.nascimento} onChange={set("nascimento")} />{err("nascimento")}</div>
          <div><Label htmlFor="tf-encarregado">Encarregado de educação {menor ? "*" : "(opcional)"}</Label><Input id="tf-encarregado" value={f.encarregado} onChange={set("encarregado")} maxLength={120} />{err("encarregado")}</div>
          <div><Label htmlFor="tf-telemovel">Telemóvel de contacto *</Label><Input id="tf-telemovel" type="tel" inputMode="tel" value={f.telemovel} onChange={set("telemovel")} maxLength={20} autoComplete="tel" />{err("telemovel")}</div>
          <div><Label htmlFor="tf-email">Email (opcional)</Label><Input id="tf-email" type="email" value={f.email} onChange={set("email")} maxLength={255} autoComplete="email" />{err("email")}</div>
          <div className="sm:col-span-2"><Label htmlFor="tf-clube">Clube atual (opcional)</Label><Input id="tf-clube" value={f.clube} onChange={set("clube")} maxLength={120} /></div>
        </div>
      </Section>

      <Section n={2} title="Posição do atleta">
        <div className="flex flex-wrap gap-2">{POSICOES.map((p) => <Chip key={p} active={posicoes.includes(p)} onClick={() => setPosicoes(toggle(posicoes, p))}>{p}</Chip>)}</div>
      </Section>

      <Section n={3} title="Disponibilidade para treinar">
        <div className="flex flex-wrap gap-2 mb-4">
          {DIAS.map((d) => (
            <Chip key={d} active={d in dias} onClick={() => setDias((cur) => { const c = { ...cur }; if (d in c) delete c[d]; else c[d] = ""; return c; })}>{d}</Chip>
          ))}
        </div>
        {DIAS.filter((d) => d in dias).length > 0 && (
          <div className="grid sm:grid-cols-2 gap-3 mb-4">
            {DIAS.filter((d) => d in dias).map((d) => (
              <div key={d}><Label htmlFor={`tf-h-${d}`}>{d} — horário</Label><Input id={`tf-h-${d}`} placeholder="Ex.: depois das 18h" value={dias[d]} maxLength={80} onChange={(e) => setDias({ ...dias, [d]: e.target.value })} /></div>
            ))}
          </div>
        )}
        <Label htmlFor="tf-disp">Informações adicionais (opcional)</Label>
        <Textarea id="tf-disp" value={f.dispNotas} onChange={set("dispNotas")} maxLength={1000} rows={2} />
        <p className="text-xs text-muted-foreground mt-2">A disponibilidade indicada não corresponde a uma marcação confirmada.</p>
      </Section>

      <Section n={4} title="O que pretendes treinar?">
        <div className="flex flex-wrap gap-2 mb-4">{OBJETIVOS.map((o) => <Chip key={o} active={objetivos.includes(o)} onClick={() => setObjetivos(toggle(objetivos, o))}>{o}</Chip>)}</div>
        <Label htmlFor="tf-obj">Quais são os principais objetivos do atleta ou aspetos que gostaria de melhorar?</Label>
        <Textarea id="tf-obj" value={f.objetivosTexto} onChange={set("objetivosTexto")} maxLength={2000} rows={3} />
      </Section>

      <Section n={5} title="Modalidade de treino">
        <div className="grid sm:grid-cols-3 gap-2">
          {[["1", "Treino individual — 1 atleta"], ["2", "Treino em grupo — 2 atletas"], ["3", "Treino em grupo — 3 atletas"], ["4", "Treino em grupo — 4 atletas"], ["5", "Treino em grupo — 5 atletas"]].map(([v, l]) => (
            <Chip key={v} active={atletas === v} onClick={() => setAtletas(v)}>{l}</Chip>
          ))}
        </div>
        {n > 1 && (
          <div className="grid sm:grid-cols-2 gap-2 mt-3">
            <Chip active={grupo === "formado"} onClick={() => setGrupo("formado")}>Já tenho o grupo formado</Chip>
            <Chip active={grupo === "informacoes"} onClick={() => setGrupo("informacoes")}>Quero informações sobre esta possibilidade</Chip>
          </div>
        )}
      </Section>

      <Section n={6} title="Pack pretendido">
        <div className="grid sm:grid-cols-2 gap-2">
          {PACKS.map((p) => [p.value, PACK_LABEL[p.value]]).map(([v, l]) => (
            <Chip key={v} active={pack === v} onClick={() => setPack(v)}>{l}</Chip>
          ))}
        </div>
        {preco && (
          <div className="mt-4 rounded-lg border border-primary/30 bg-primary/5 p-4 flex flex-wrap items-baseline justify-between gap-2" data-testid="form-preco">
            <span className="text-sm text-muted-foreground">Valor {n > 1 ? "do grupo completo" : "do atleta"}</span>
            <span className="flex items-baseline gap-2">
              {preco.poupanca > 0 && <span className="text-muted-foreground line-through text-sm">{eur(preco.original)}</span>}
              <span className="font-heading font-bold text-2xl text-gradient-gold">{eur(preco.total)}</span>
            </span>
          </div>
        )}
      </Section>

      <Section n={7} title="Privacidade e envio">
        <div className="flex items-start gap-3">
          <Checkbox id="tf-privacidade" checked={privacidade} onCheckedChange={(v) => setPrivacidade(v === true)} />
          <Label htmlFor="tf-privacidade" className="leading-snug font-normal">Li e aceito a <Link to="/politica-privacidade" target="_blank" className="text-primary underline">Política de Privacidade</Link>. *</Label>
        </div>
        {err("privacidade")}
        <p className="text-xs text-muted-foreground mt-3">Não é pedido qualquer pagamento nesta fase.</p>
        {submitError && <p className="text-sm text-destructive mt-3" role="alert">{submitError}</p>}
        <button type="submit" disabled={sending}
          className="mt-5 w-full inline-flex items-center justify-center gap-2 bg-gradient-gold text-primary-foreground px-6 py-4 rounded-lg font-heading font-bold uppercase tracking-wider hover:opacity-90 disabled:opacity-60">
          {sending && <Loader2 className="w-4 h-4 animate-spin" />} Enviar pedido de treino
        </button>
      </Section>
    </form>
  );
};
export default TreinoRequestForm;
