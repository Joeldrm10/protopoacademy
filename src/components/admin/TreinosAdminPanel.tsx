import { useCallback, useEffect, useMemo, useState } from "react";
import { CalendarDays, Download, Loader2, MessageCircle, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ESTADOS_PEDIDO, ESTADOS_SESSAO, PACK_LABEL, eur, estadoPagamento, formatDisponibilidade, idade } from "@/lib/treinos";
import { buildTreinosExcel } from "@/lib/treinosExcel";
import { downloadBlob } from "@/lib/downloadFile";

type Pedido = Tables<"treino_pedidos">;
type Pack = Tables<"treino_packs">;
type Sessao = Tables<"treino_sessoes">;
type Pagamento = Tables<"treino_pagamentos">;

const fmtDate = (d: string) => new Date(d + (d.length === 10 ? "T00:00:00" : "")).toLocaleDateString("pt-PT");
const addMin = (t: string, m: number) => { const [h, mi] = t.split(":").map(Number); const x = h * 60 + mi + m; return `${String(Math.floor(x / 60) % 24).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`; };
const wa = (tel: string) => `https://wa.me/${tel.replace(/\D/g, "").replace(/^(9\d{8})$/, "351$1")}`;
const Stat = ({ label, value }: { label: string; value: string | number }) => (
  <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p><p className="font-heading font-bold text-2xl text-foreground mt-1">{value}</p></div>
);

async function fetchAll<T>(table: "treino_pedidos" | "treino_packs" | "treino_sessoes" | "treino_pagamentos") {
  const out: T[] = []; let from = 0;
  while (true) {
    const { data, error } = await supabase.from(table).select("*").order("created_at", { ascending: false }).range(from, from + 999);
    if (error) throw error;
    out.push(...((data || []) as T[]));
    if (!data || data.length < 1000) break;
    from += 1000;
  }
  return out;
}

const TreinosAdminPanel = () => {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [packs, setPacks] = useState<Pack[]>([]);
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [pagamentos, setPagamentos] = useState<Pagamento[]>([]);
  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);

  const load = useCallback(async () => {
    try {
      const [a, b, c, d] = await Promise.all([fetchAll<Pedido>("treino_pedidos"), fetchAll<Pack>("treino_packs"), fetchAll<Sessao>("treino_sessoes"), fetchAll<Pagamento>("treino_pagamentos")]);
      setPedidos(a); setPacks(b); setSessoes(c); setPagamentos(d);
    } catch { toast.error("Erro ao carregar os Treinos Individuais"); }
    setLoading(false);
  }, []);
  useEffect(() => { load(); }, [load]);

  const pedidoById = useMemo(() => new Map(pedidos.map((p) => [p.id, p])), [pedidos]);
  const realizados = (packId: string) => sessoes.filter((s) => s.pack_id === packId && s.estado === "realizado").length;
  const pago = (packId: string) => pagamentos.filter((p) => p.pack_id === packId).reduce((s, p) => s + Number(p.valor), 0);
  const packStats = (pk: Pack) => { const r = realizados(pk.id); const pg = pago(pk.id); return { r, rest: pk.treinos_adquiridos - r, pg, falta: Math.max(Number(pk.valor_total) - pg, 0) }; };

  const run = async (p: PromiseLike<{ error: { message: string } | null }>, ok: string) => {
    const { error } = await p;
    if (error) { toast.error(error.message); return false; }
    toast.success(ok); await load(); return true;
  };

  const today = new Date().toISOString().slice(0, 10);
  const totalRecebido = pagamentos.reduce((s, p) => s + Number(p.valor), 0);
  const porReceber = packs.reduce((s, pk) => s + packStats(pk).falta, 0);
  const packsAtivos = packs.filter((pk) => packStats(pk).rest > 0);
  const proximas = sessoes.filter((s) => s.estado === "agendado" && s.data >= today).sort((a, b) => (a.data + a.hora_inicio).localeCompare(b.data + b.hora_inicio));

  const exportar = async () => {
    setExporting(true);
    try {
      const { data: auth } = await supabase.auth.getUser();
      const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: auth.user?.id ?? "", _role: "admin" });
      if (!isAdmin) throw new Error("Sem permissão");
      const [ps, pks, ss, pgs] = await Promise.all([fetchAll<Pedido>("treino_pedidos"), fetchAll<Pack>("treino_packs"), fetchAll<Sessao>("treino_sessoes"), fetchAll<Pagamento>("treino_pagamentos")]);
      const rows = ps.map((p) => {
        const own = pks.filter((k) => k.pedido_id === p.id);
        const total = own.reduce((s, k) => s + Number(k.valor_total), 0);
        const pg = pgs.filter((x) => own.some((k) => k.id === x.pack_id)).reduce((s, x) => s + Number(x.valor), 0);
        const adq = own.reduce((s, k) => s + k.treinos_adquiridos, 0);
        const real = ss.filter((x) => x.estado === "realizado" && own.some((k) => k.id === x.pack_id)).length;
        return {
          nome: p.nome_atleta, idade: idade(p.data_nascimento), nascimento: new Date(p.data_nascimento + "T00:00:00Z"), encarregado: p.encarregado ?? "", telemovel: p.telemovel,
          posicao: p.posicoes.join(", "), clube: p.clube ?? "", disponibilidade: [formatDisponibilidade(p.disponibilidade), p.disponibilidade_notas].filter(Boolean).join(" — "),
          objetivos: [p.objetivos.join(", "), p.objetivos_texto].filter(Boolean).join(" — "),
          modalidade: p.atletas ? (p.atletas === 1 ? "Individual" : `Grupo de ${p.atletas}`) : "Ainda não sei",
          pack: own.length ? own.map((k) => PACK_LABEL[k.tipo]).join(", ") : p.pack ? `${PACK_LABEL[p.pack]} (pretendido)` : "Ainda não decidido",
          total: own.length ? total : null, pago: own.length ? pg : null, falta: own.length ? Math.max(total - pg, 0) : null,
          estadoPagamento: own.length ? estadoPagamento(total, pg) : "Sem pack atribuído",
          realizados: own.length ? real : null, restantes: own.length ? adq - real : null, estadoPedido: ESTADOS_PEDIDO[p.estado],
        };
      });
      downloadBlob(await buildTreinosExcel(rows), `treinos-individuais-${today}.xlsx`);
    } catch { toast.error("Não foi possível exportar"); }
    setExporting(false);
  };

  if (loading) return <div className="py-16 flex justify-center"><Loader2 className="w-6 h-6 animate-spin text-primary" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap justify-between gap-3 items-center">
        <h2 className="font-heading text-2xl text-foreground tracking-wider">Treinos Individuais</h2>
        <Button onClick={exportar} disabled={exporting} className="bg-gradient-gold text-primary-foreground font-heading uppercase">
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Download className="w-4 h-4" />} Exportar Treinos Individuais para Excel
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3">
        <Stat label="Novos pedidos" value={pedidos.filter((p) => p.estado === "novo").length} />
        <Stat label="Atletas ativos" value={new Set(packsAtivos.map((k) => k.pedido_id)).size} />
        <Stat label="Treinos agendados" value={sessoes.filter((s) => s.estado === "agendado").length} />
        <Stat label="Treinos realizados" value={sessoes.filter((s) => s.estado === "realizado").length} />
        <Stat label="Packs ativos" value={packsAtivos.length} />
        <Stat label="Valor recebido" value={eur(totalRecebido)} />
        <Stat label="Valor por receber" value={eur(porReceber)} />
      </div>

      <div className="bg-card border border-border rounded-xl p-4">
        <p className="font-heading uppercase tracking-wider text-sm text-muted-foreground mb-3 flex items-center gap-2"><CalendarDays className="w-4 h-4 text-primary" />Próximas marcações</p>
        {proximas.length === 0 ? <p className="text-sm text-muted-foreground">Sem marcações agendadas.</p> : (
          <ul className="space-y-1 text-sm">{proximas.slice(0, 5).map((s) => <li key={s.id} className="text-foreground">{fmtDate(s.data)} · {s.hora_inicio.slice(0, 5)}–{s.hora_fim.slice(0, 5)} · {pedidoById.get(s.pedido_id)?.nome_atleta} · {s.treinador}</li>)}</ul>
        )}
      </div>

      <Tabs defaultValue="pedidos">
        <TabsList className="flex-wrap h-auto">
          <TabsTrigger value="pedidos">Pedidos de treino</TabsTrigger>
          <TabsTrigger value="atletas">Atletas</TabsTrigger>
          <TabsTrigger value="marcacoes">Marcações</TabsTrigger>
          <TabsTrigger value="packs">Packs</TabsTrigger>
          <TabsTrigger value="pagamentos">Pagamentos</TabsTrigger>
        </TabsList>

        <TabsContent value="pedidos" className="space-y-3">
          {pedidos.length === 0 && <p className="text-muted-foreground text-sm">Ainda não existem pedidos.</p>}
          {pedidos.map((p) => (
            <details key={p.id} className="bg-card border border-border rounded-xl p-4">
              <summary className="cursor-pointer flex flex-wrap gap-2 justify-between items-center">
                <span className="font-semibold text-foreground">{p.nome_atleta} <span className="text-muted-foreground font-normal text-sm">· {fmtDate(p.created_at.slice(0, 10))}</span></span>
                <span className="text-xs px-2 py-1 rounded bg-primary/15 text-primary">{ESTADOS_PEDIDO[p.estado]}</span>
              </summary>
              <PedidoDetalhe p={p} />
              <div className="flex flex-wrap gap-2 mt-4">
                <Select value={p.estado} onValueChange={(v) => run(supabase.from("treino_pedidos").update({ estado: v }).eq("id", p.id), "Estado atualizado")}>
                  <SelectTrigger className="w-56"><SelectValue /></SelectTrigger>
                  <SelectContent>{Object.entries(ESTADOS_PEDIDO).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
                </Select>
                <a href={wa(p.telemovel)} target="_blank" rel="noopener noreferrer"><Button variant="outline"><MessageCircle className="w-4 h-4" /> WhatsApp</Button></a>
              </div>
            </details>
          ))}
        </TabsContent>

        <TabsContent value="atletas" className="space-y-3">
          {pedidos.filter((p) => p.estado !== "cancelado").map((p) => <AtletaCard key={p.id} p={p} sessoes={sessoes.filter((s) => s.pedido_id === p.id)} onSave={(notas) => run(supabase.from("treino_pedidos").update({ notas_internas: notas }).eq("id", p.id), "Observações guardadas")} />)}
        </TabsContent>

        <TabsContent value="marcacoes">
          <Marcacoes pedidos={pedidos} packs={packs} sessoes={sessoes} run={run} />
        </TabsContent>

        <TabsContent value="packs" className="space-y-4">
          <NovoPack pedidos={pedidos} run={run} />
          {packs.map((pk) => { const s = packStats(pk); return (
            <div key={pk.id} className="bg-card border border-border rounded-xl p-4 grid sm:grid-cols-4 gap-2 text-sm">
              <div className="sm:col-span-4 flex justify-between"><span className="font-semibold text-foreground">{PACK_LABEL[pk.tipo]} · {pedidoById.get(pk.pedido_id)?.nome_atleta}{pk.atletas > 1 ? ` (grupo de ${pk.atletas})` : ""}</span>
                <Button size="sm" variant="ghost" aria-label="Apagar pack" onClick={() => confirm("Apagar este pack e os seus pagamentos?") && run(supabase.from("treino_packs").delete().eq("id", pk.id), "Pack apagado")}><Trash2 className="w-4 h-4" /></Button></div>
              <span>Valor total: <b>{eur(Number(pk.valor_total))}</b></span><span>Pago: <b>{eur(s.pg)}</b></span><span>Em falta: <b>{eur(s.falta)}</b></span><span>{estadoPagamento(Number(pk.valor_total), s.pg)}</span>
              <span>Adquiridos: <b>{pk.treinos_adquiridos}</b></span><span>Realizados: <b>{s.r}</b></span><span>Restantes: <b>{s.rest}</b></span>
            </div>); })}
        </TabsContent>

        <TabsContent value="pagamentos" className="space-y-4">
          <NovoPagamento packs={packs} pedidoById={pedidoById} run={run} />
          {pagamentos.map((pg) => { const pk = packs.find((k) => k.id === pg.pack_id); return (
            <div key={pg.id} className="bg-card border border-border rounded-xl p-3 flex flex-wrap justify-between gap-2 text-sm">
              <span className="text-foreground">{fmtDate(pg.data)} · {pk && pedidoById.get(pk.pedido_id)?.nome_atleta} · {pk && PACK_LABEL[pk.tipo]} · <b>{eur(Number(pg.valor))}</b> {pg.metodo && `· ${pg.metodo}`}</span>
              <Button size="sm" variant="ghost" aria-label="Apagar pagamento" onClick={() => confirm("Apagar este pagamento?") && run(supabase.from("treino_pagamentos").delete().eq("id", pg.id), "Pagamento apagado")}><Trash2 className="w-4 h-4" /></Button>
            </div>); })}
        </TabsContent>
      </Tabs>
    </div>
  );
};

const PedidoDetalhe = ({ p }: { p: Pedido }) => (
  <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm mt-3">
    {[["Nascimento", `${fmtDate(p.data_nascimento)} (${idade(p.data_nascimento)} anos)`], ["Encarregado", p.encarregado], ["Telemóvel", p.telemovel], ["Email", p.email], ["Clube", p.clube],
      ["Posição", p.posicoes.join(", ")], ["Disponibilidade", formatDisponibilidade(p.disponibilidade)], ["Notas de disponibilidade", p.disponibilidade_notas],
      ["Objetivos", p.objetivos.join(", ")], ["Objetivos (texto)", p.objetivos_texto], ["Modalidade", p.atletas ? (p.atletas === 1 ? "Individual" : `Grupo de ${p.atletas}${p.grupo_formado === "formado" ? " — grupo formado" : p.grupo_formado ? " — quer informações" : ""}`) : "Ainda não sabe"],
      ["Pack pretendido", p.pack ? PACK_LABEL[p.pack] : "Ainda não decidiu"], ["Valor estimado", p.valor_estimado != null ? eur(Number(p.valor_estimado)) : "—"]]
      .map(([k, v]) => <div key={k as string} className="flex gap-2"><dt className="text-muted-foreground shrink-0">{k}:</dt><dd className="text-foreground">{v || "—"}</dd></div>)}
  </dl>
);

const AtletaCard = ({ p, sessoes, onSave }: { p: Pedido; sessoes: Sessao[]; onSave: (n: string) => void }) => {
  const [notas, setNotas] = useState(p.notas_internas ?? "");
  return (
    <details className="bg-card border border-border rounded-xl p-4">
      <summary className="cursor-pointer font-semibold text-foreground">{p.nome_atleta} · {idade(p.data_nascimento)} anos</summary>
      <PedidoDetalhe p={p} />
      <p className="text-sm text-muted-foreground mt-3">Histórico de treinos:</p>
      {sessoes.length === 0 ? <p className="text-sm text-foreground">Sem treinos.</p> : <ul className="text-sm text-foreground">{sessoes.map((s) => <li key={s.id}>{fmtDate(s.data)} · {s.hora_inicio.slice(0, 5)} · {ESTADOS_SESSAO[s.estado]} · {s.treinador}</li>)}</ul>}
      <Textarea className="mt-3" placeholder="Observações internas dos treinadores" value={notas} onChange={(e) => setNotas(e.target.value)} />
      <Button size="sm" className="mt-2" onClick={() => onSave(notas)}>Guardar observações</Button>
    </details>
  );
};

type Run = (p: PromiseLike<{ error: { message: string } | null }>, ok: string) => Promise<boolean>;

const NovoPack = ({ pedidos, run }: { pedidos: Pedido[]; run: Run }) => {
  const [pedido, setPedido] = useState(""); const [tipo, setTipo] = useState("pack10"); const [atletas, setAtletas] = useState("1");
  return (
    <div className="bg-card border border-primary/30 rounded-xl p-4 flex flex-wrap gap-2 items-end">
      <Select value={pedido} onValueChange={(v) => { setPedido(v); const p = pedidos.find((x) => x.id === v); if (p?.atletas) setAtletas(String(p.atletas)); if (p?.pack) setTipo(p.pack); }}>
        <SelectTrigger className="w-56"><SelectValue placeholder="Atleta / grupo" /></SelectTrigger>
        <SelectContent>{pedidos.map((p) => <SelectItem key={p.id} value={p.id}>{p.nome_atleta}</SelectItem>)}</SelectContent>
      </Select>
      <Select value={tipo} onValueChange={setTipo}><SelectTrigger className="w-48"><SelectValue /></SelectTrigger><SelectContent>{Object.entries(PACK_LABEL).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent></Select>
      <Select value={atletas} onValueChange={setAtletas}><SelectTrigger className="w-32"><SelectValue /></SelectTrigger><SelectContent>{[1, 2, 3, 4, 5].map((n) => <SelectItem key={n} value={String(n)}>{n} atleta{n > 1 ? "s" : ""}</SelectItem>)}</SelectContent></Select>
      <Button disabled={!pedido} onClick={async () => { if (await run(supabase.from("treino_packs").insert({ pedido_id: pedido, tipo, atletas: Number(atletas) }), "Pack atribuído")) setPedido(""); }}><Plus className="w-4 h-4" /> Atribuir pack</Button>
    </div>
  );
};

const NovoPagamento = ({ packs, pedidoById, run }: { packs: Pack[]; pedidoById: Map<string, Pedido>; run: Run }) => {
  const [pack, setPack] = useState(""); const [valor, setValor] = useState(""); const [data, setData] = useState(new Date().toISOString().slice(0, 10)); const [metodo, setMetodo] = useState("");
  return (
    <div className="bg-card border border-primary/30 rounded-xl p-4 flex flex-wrap gap-2 items-end">
      <Select value={pack} onValueChange={setPack}><SelectTrigger className="w-64"><SelectValue placeholder="Pack" /></SelectTrigger>
        <SelectContent>{packs.map((k) => <SelectItem key={k.id} value={k.id}>{pedidoById.get(k.pedido_id)?.nome_atleta} · {PACK_LABEL[k.tipo]}</SelectItem>)}</SelectContent></Select>
      <Input className="w-28" type="number" min="0.01" step="0.01" placeholder="Valor €" value={valor} onChange={(e) => setValor(e.target.value)} />
      <Input className="w-40" type="date" value={data} onChange={(e) => setData(e.target.value)} />
      <Input className="w-40" placeholder="Método (opcional)" value={metodo} onChange={(e) => setMetodo(e.target.value)} />
      <Button disabled={!pack || !(Number(valor) > 0)} onClick={async () => { if (await run(supabase.from("treino_pagamentos").insert({ pack_id: pack, valor: Number(valor), data, metodo: metodo || null }), "Pagamento registado")) setValor(""); }}><Plus className="w-4 h-4" /> Registar pagamento</Button>
    </div>
  );
};

const Marcacoes = ({ pedidos, packs, sessoes, run }: { pedidos: Pedido[]; packs: Pack[]; sessoes: Sessao[]; run: Run }) => {
  const empty = { pedido_id: "", pack_id: "", data: new Date().toISOString().slice(0, 10), hora_inicio: "18:00", hora_fim: "19:00", treinador: "", local: "", observacoes: "" };
  const [f, setF] = useState(empty);
  const [mes, setMes] = useState(new Date().toISOString().slice(0, 7));
  const nome = (id: string) => pedidos.find((p) => p.id === id)?.nome_atleta;
  const doMes = sessoes.filter((s) => s.data.startsWith(mes)).sort((a, b) => (a.data + a.hora_inicio).localeCompare(b.data + b.hora_inicio));
  const dias = [...new Set(doMes.map((s) => s.data))];
  return (
    <div className="space-y-4">
      <div className="bg-card border border-primary/30 rounded-xl p-4 grid sm:grid-cols-4 gap-2">
        <Select value={f.pedido_id} onValueChange={(v) => setF({ ...f, pedido_id: v, pack_id: "" })}><SelectTrigger><SelectValue placeholder="Atleta / grupo" /></SelectTrigger>
          <SelectContent>{pedidos.map((p) => <SelectItem key={p.id} value={p.id}>{p.nome_atleta}</SelectItem>)}</SelectContent></Select>
        <Select value={f.pack_id} onValueChange={(v) => setF({ ...f, pack_id: v })}><SelectTrigger><SelectValue placeholder="Pack (opcional)" /></SelectTrigger>
          <SelectContent>{packs.filter((k) => k.pedido_id === f.pedido_id).map((k) => <SelectItem key={k.id} value={k.id}>{PACK_LABEL[k.tipo]}</SelectItem>)}</SelectContent></Select>
        <Input type="date" aria-label="Data" value={f.data} onChange={(e) => setF({ ...f, data: e.target.value })} />
        <div className="flex gap-2"><Input type="time" aria-label="Hora de início" value={f.hora_inicio} onChange={(e) => setF({ ...f, hora_inicio: e.target.value, hora_fim: addMin(e.target.value, 60) })} /><Input type="time" aria-label="Hora de fim" value={f.hora_fim} onChange={(e) => setF({ ...f, hora_fim: e.target.value })} /></div>
        <Input placeholder="Treinador responsável" value={f.treinador} onChange={(e) => setF({ ...f, treinador: e.target.value })} />
        <Input placeholder="Local" value={f.local} onChange={(e) => setF({ ...f, local: e.target.value })} />
        <Input placeholder="Observações" value={f.observacoes} onChange={(e) => setF({ ...f, observacoes: e.target.value })} />
        <Button disabled={!f.pedido_id || !f.treinador.trim()} onClick={async () => { if (await run(supabase.from("treino_sessoes").insert({ ...f, pack_id: f.pack_id || null, local: f.local || null, observacoes: f.observacoes || null }), "Marcação criada")) setF(empty); }}><Plus className="w-4 h-4" /> Criar marcação</Button>
      </div>
      <div className="flex items-center gap-2"><span className="text-sm text-muted-foreground">Calendário de</span><Input type="month" className="w-44" value={mes} onChange={(e) => setMes(e.target.value)} /></div>
      {dias.length === 0 && <p className="text-sm text-muted-foreground">Sem marcações neste mês.</p>}
      {dias.map((d) => (
        <div key={d}>
          <p className="font-heading uppercase tracking-wider text-sm text-primary mb-2">{new Date(d + "T00:00:00").toLocaleDateString("pt-PT", { weekday: "long", day: "numeric", month: "long" })}</p>
          <div className="space-y-2">{doMes.filter((s) => s.data === d).map((s) => (
            <div key={s.id} className="bg-card border border-border rounded-xl p-3 flex flex-wrap gap-2 justify-between items-center text-sm">
              <span className="text-foreground">{s.hora_inicio.slice(0, 5)}–{s.hora_fim.slice(0, 5)} · <b>{nome(s.pedido_id)}</b> · {s.treinador}{s.local ? ` · ${s.local}` : ""}{s.observacoes ? ` · ${s.observacoes}` : ""}{s.pack_id ? ` · ${PACK_LABEL[packs.find((k) => k.id === s.pack_id)?.tipo ?? ""] ?? ""}` : ""}</span>
              <Select value={s.estado} onValueChange={(v) => run(supabase.from("treino_sessoes").update({ estado: v }).eq("id", s.id), "Marcação atualizada")}>
                <SelectTrigger className="w-40"><SelectValue /></SelectTrigger>
                <SelectContent>{Object.entries(ESTADOS_SESSAO).map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
              </Select>
            </div>))}</div>
        </div>
      ))}
    </div>
  );
};

export default TreinosAdminPanel;
