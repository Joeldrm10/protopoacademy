import { Fragment, useMemo, useState } from "react";
import { ChevronDown, Loader2, MessageCircle, Pencil, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ESTADOS_PEDIDO, ESTADO_OPCOES, PACK_LABEL, eur, estadoPagamento, formatDisponibilidade, idade } from "@/lib/treinos";

type Pedido = Tables<"treino_pedidos">;
type Pack = Tables<"treino_packs">;
type Pagamento = Tables<"treino_pagamentos">;
type Run = (p: PromiseLike<{ error: { message: string } | null }>, ok: string) => Promise<boolean>;

const fmtDate = (value: string) => new Date(value + (value.length === 10 ? "T00:00:00" : "")).toLocaleDateString("pt-PT");
const contactUrl = (phone: string, name: string) => {
  const digits = phone.replace(/\D/g, "").replace(/^(9\d{8})$/, "351$1");
  return `https://wa.me/${digits}?text=${encodeURIComponent(`Olá! Contacto da ProTopo Academy sobre o pedido de treino de ${name}.`)}`;
};
const normalize = (value: string) => value.toLocaleLowerCase("pt-PT").normalize("NFD").replace(/[\u0300-\u036f]/g, "");
const listToText = (items: string[]) => items.join(", ");
const textToList = (value: string) => value.split(/[,\n]/).map((item) => item.trim()).filter(Boolean);
const parseDisponibilidade = (value: string) => value.split(/[;\n]/).map((item) => item.trim()).filter(Boolean).map((item) => {
  const match = item.match(/^(.*?)\s*\(([^)]*)\)$/);
  return { dia: (match?.[1] ?? item).trim(), horario: (match?.[2] ?? "").trim() };
});

type EditState = {
  nome: string; nascimento: string; encarregado: string; telemovel: string; email: string; clube: string;
  posicoes: string; disponibilidade: string; disponibilidadeNotas: string; objetivos: string; objetivosTexto: string;
  atletas: string; grupo: string; pack: string; notas: string;
};

const toEditState = (p: Pedido): EditState => ({
  nome: p.nome_atleta, nascimento: p.data_nascimento, encarregado: p.encarregado ?? "", telemovel: p.telemovel,
  email: p.email ?? "", clube: p.clube ?? "", posicoes: listToText(p.posicoes), disponibilidade: formatDisponibilidade(p.disponibilidade),
  disponibilidadeNotas: p.disponibilidade_notas ?? "", objetivos: listToText(p.objetivos), objetivosTexto: p.objetivos_texto ?? "",
  atletas: p.atletas ? String(p.atletas) : "0", grupo: p.grupo_formado ?? "0", pack: p.pack ?? "0", notas: p.notas_internas ?? "",
});

const modalidadeOf = (p: Pedido) => p.atletas ? (p.atletas === 1 ? "Individual" : `Grupo de ${p.atletas}${p.grupo_formado === "formado" ? " — grupo formado" : p.grupo_formado ? " — quer informações" : ""}`) : "Não indicada";
const estadoBadge: Record<string, string> = {
  novo: "bg-yellow-500/15 text-yellow-500 border-yellow-500/30", contactado: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  confirmado: "bg-green-500/15 text-green-500 border-green-500/30", cancelado: "bg-destructive/15 text-destructive border-destructive/30",
  concluido: "bg-secondary text-muted-foreground border-border", aguardar: "bg-secondary text-muted-foreground border-border",
};
const Card = ({ label, value, tone = "" }: { label: string; value: string | number; tone?: string }) => (
  <div className="bg-card border border-border rounded-xl p-4"><p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p><p className={`font-heading font-bold text-2xl mt-1 ${tone || "text-foreground"}`}>{value}</p></div>
);
const Info = ({ label, value }: { label: string; value: string }) => (
  <div><p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p><p className="text-foreground whitespace-pre-line break-words">{value || "—"}</p></div>
);

const TreinoPedidosTable = ({ pedidos, packs, pagamentos, run }: { pedidos: Pedido[]; packs: Pack[]; pagamentos: Pagamento[]; run: Run }) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("todos");
  const [modalidade, setModalidade] = useState("todas");
  const [packFilter, setPackFilter] = useState("todos");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [editing, setEditing] = useState<Pedido | null>(null);
  const filtered = useMemo(() => {
    const query = normalize(search.trim());
    return pedidos.filter((p) => {
      if (status !== "todos" && p.estado !== status) return false;
      if (modalidade === "individual" && p.atletas !== 1) return false;
      if (modalidade === "grupo" && !(p.atletas && p.atletas > 1)) return false;
      if (modalidade === "nd" && p.atletas) return false;
      if (packFilter !== "todos" && (p.pack ?? "nd") !== packFilter) return false;
      return !query || normalize(p.nome_atleta).includes(query);
    });
  }, [pedidos, search, status, modalidade, packFilter]);

  const financial = (p: Pedido) => {
    const own = packs.filter((pack) => pack.pedido_id === p.id);
    const total = own.reduce((sum, pack) => sum + Number(pack.valor_total), 0);
    const paid = pagamentos.filter((payment) => own.some((pack) => pack.id === payment.pack_id)).reduce((sum, payment) => sum + Number(payment.valor), 0);
    return {
      own, paid,
      value: own.length ? total : p.valor_estimado != null ? Number(p.valor_estimado) : null,
      payment: own.length ? estadoPagamento(total, paid) : "Sem pack atribuído",
    };
  };
  const ativos = pedidos.filter((p) => p.estado !== "cancelado");
  const prevista = ativos.reduce((sum, p) => sum + (financial(p).value ?? 0), 0);
  const recebido = pagamentos.reduce((sum, payment) => sum + Number(payment.valor), 0);
  const filtersOn = search || status !== "todos" || modalidade !== "todas" || packFilter !== "todos";

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <Card label="Total de inscrições" value={pedidos.length} />
        <Card label="Inscrições filtradas" value={filtered.length} />
        <Card label="Confirmados" value={pedidos.filter((p) => p.estado === "confirmado").length} tone="text-green-500" />
        <Card label="Pendentes" value={pedidos.filter((p) => p.estado === "novo").length} tone="text-yellow-500" />
        <Card label="Cancelados" value={pedidos.filter((p) => p.estado === "cancelado").length} tone="text-destructive" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Card label="Receita total prevista" value={eur(prevista)} tone="text-primary" />
        <Card label="Valor recebido" value={eur(recebido)} tone="text-green-500" />
        <Card label="Valor por receber" value={eur(Math.max(prevista - recebido, 0))} tone="text-yellow-500" />
      </div>

      <div className="bg-card border border-border rounded-xl p-4 grid gap-3 md:grid-cols-[1fr_repeat(3,12rem)_auto] md:items-end">
        <div>
          <Label htmlFor="treino-search">Nome do atleta</Label>
          <div className="relative mt-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input id="treino-search" className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Pesquisar atleta" />
          </div>
        </div>
        <div>
          <Label htmlFor="treino-status-filter">Estado</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="treino-status-filter" className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os estados</SelectItem>
              {ESTADO_OPCOES.map((value) => <SelectItem key={value} value={value}>{ESTADOS_PEDIDO[value]}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="treino-modalidade-filter">Modalidade</Label>
          <Select value={modalidade} onValueChange={setModalidade}>
            <SelectTrigger id="treino-modalidade-filter" className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todas">Todas</SelectItem><SelectItem value="individual">Individual</SelectItem>
              <SelectItem value="grupo">Grupo</SelectItem><SelectItem value="nd">Não indicada</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label htmlFor="treino-pack-filter">Pack</Label>
          <Select value={packFilter} onValueChange={setPackFilter}>
            <SelectTrigger id="treino-pack-filter" className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os packs</SelectItem>
              {Object.entries(PACK_LABEL).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}
              <SelectItem value="nd">Não indicado</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {filtersOn ? <Button variant="outline" onClick={() => { setSearch(""); setStatus("todos"); setModalidade("todas"); setPackFilter("todos"); }}>Limpar</Button> : <span />}
      </div>

      <div className="bg-card border border-border rounded-xl overflow-x-auto">
        <table className="w-full min-w-[1100px] text-sm text-left">
          <thead className="bg-secondary text-muted-foreground">
            <tr>{["Estado", "Nome do atleta", "Idade", "Telemóvel", "Modalidade", "Pack", "Valor", "Pagamento", "Data de inscrição"].map((heading) => <th key={heading} className="px-3 py-3 font-heading uppercase tracking-wide text-xs whitespace-nowrap">{heading}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((p) => {
              const money = financial(p);
              const open = expanded === p.id;
              return (
                <Fragment key={p.id}>
                  <tr className="align-middle text-foreground">
                    <td className="px-3 py-3 w-48">
                      <Select value={p.estado} onValueChange={(value) => run(supabaseUpdateEstado(p.id, value), "Estado atualizado")}>
                        <SelectTrigger aria-label={`Estado de ${p.nome_atleta}`} className={`h-8 border ${estadoBadge[p.estado] ?? ""}`}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          {ESTADO_OPCOES.map((value) => <SelectItem key={value} value={value}>{ESTADOS_PEDIDO[value]}</SelectItem>)}
                          {!ESTADO_OPCOES.includes(p.estado) && <SelectItem value={p.estado}>{ESTADOS_PEDIDO[p.estado] ?? p.estado}</SelectItem>}
                        </SelectContent>
                      </Select>
                    </td>
                    <td className="px-3 py-3">
                      <button type="button" aria-expanded={open} onClick={() => setExpanded(open ? null : p.id)} className="flex items-center gap-1 font-semibold text-left hover:text-primary">
                        <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${open ? "rotate-180" : ""}`} />{p.nome_atleta}
                      </button>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">{idade(p.data_nascimento)} anos</td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <a href={contactUrl(p.telemovel, p.nome_atleta)} target="_blank" rel="noopener noreferrer" aria-label={`Contactar ${p.nome_atleta} pelo WhatsApp`} className="inline-flex items-center gap-1.5 text-green-500 hover:underline"><MessageCircle className="w-4 h-4" />{p.telemovel}</a>
                    </td>
                    <td className="px-3 py-3">{modalidadeOf(p)}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{p.pack ? PACK_LABEL[p.pack] : "Não indicado"}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{money.value != null ? eur(money.value) : "—"}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{money.payment}</td>
                    <td className="px-3 py-3 whitespace-nowrap">{fmtDate(p.created_at.slice(0, 10))}</td>
                  </tr>
                  {open && (
                    <tr className="bg-secondary/30">
                      <td colSpan={9} className="px-4 py-5">
                        <div className="grid md:grid-cols-3 gap-6">
                          <div className="space-y-3">
                            <p className="font-heading uppercase tracking-wider text-primary text-sm">Dados do atleta</p>
                            <Info label="Nome completo" value={p.nome_atleta} />
                            <Info label="Data de nascimento" value={fmtDate(p.data_nascimento)} />
                            <Info label="Idade" value={`${idade(p.data_nascimento)} anos`} />
                            <Info label="Clube atual" value={p.clube ?? ""} />
                            <Info label="Posição" value={p.posicoes.join(", ")} />
                          </div>
                          <div className="space-y-3">
                            <p className="font-heading uppercase tracking-wider text-primary text-sm">Encarregado de educação</p>
                            <Info label="Nome" value={p.encarregado ?? ""} />
                            <Info label="Telemóvel" value={p.telemovel} />
                            <Info label="Email" value={p.email ?? ""} />
                            <p className="font-heading uppercase tracking-wider text-primary text-sm pt-2">Observações internas</p>
                            <Info label="Notas" value={p.notas_internas ?? ""} />
                          </div>
                          <div className="space-y-3">
                            <p className="font-heading uppercase tracking-wider text-primary text-sm">Informações de treino</p>
                            <Info label="Dias disponíveis" value={formatDisponibilidade(p.disponibilidade)} />
                            <Info label="Informações adicionais sobre a disponibilidade" value={p.disponibilidade_notas ?? ""} />
                            <Info label="Componentes técnicos e físicos" value={p.objetivos.join(", ")} />
                            <Info label="Objetivos do atleta" value={p.objetivos_texto ?? ""} />
                            <Info label="Modalidade de treino" value={modalidadeOf(p)} />
                            <Info label="Pack escolhido" value={p.pack ? PACK_LABEL[p.pack] : "Não indicado"} />
                            <Info label="Valor final" value={money.value != null ? eur(money.value) : "—"} />
                          </div>
                        </div>
                        <div className="mt-5 flex flex-wrap items-end gap-3 border-t border-border pt-4">
                          <Button size="sm" variant="outline" onClick={() => setEditing(p)}><Pencil className="w-4 h-4" />Editar informações e observações</Button>
                          {money.own.length > 0
                            ? <QuickPayment packId={money.own[0].id} name={p.nome_atleta} run={run} />
                            : <p className="text-xs text-muted-foreground">Para registar pagamentos, atribua primeiro um pack no separador "Packs".</p>}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={9} className="px-4 py-10 text-center text-muted-foreground">Nenhuma inscrição corresponde aos filtros.</td></tr>}
          </tbody>
        </table>
      </div>

      <Dialog open={!!editing} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader><DialogTitle>Editar pedido de treino</DialogTitle><DialogDescription>Atualize os dados do pedido. Os preços são recalculados pelas regras existentes.</DialogDescription></DialogHeader>
          {editing && <EditPedidoForm key={editing.id} pedido={editing} run={run} onSaved={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
};

const supabaseUpdateEstado = (id: string, estado: string) => supabase.from("treino_pedidos").update({ estado }).eq("id", id);

const QuickPayment = ({ packId, name, run }: { packId: string; name: string; run: Run }) => {
  const [valor, setValor] = useState("");
  const [metodo, setMetodo] = useState("");
  const [saving, setSaving] = useState(false);
  const save = async () => {
    const v = Number(valor.replace(",", "."));
    if (!(v > 0) || saving) return;
    setSaving(true);
    const ok = await run(supabase.from("treino_pagamentos").insert({ pack_id: packId, valor: v, metodo: metodo.trim() || null }), "Pagamento registado");
    setSaving(false);
    if (ok) { setValor(""); setMetodo(""); }
  };
  return (
    <div className="flex flex-wrap items-end gap-2">
      <div><Label htmlFor={`pag-${packId}`} className="text-xs">Valor recebido (€)</Label><Input id={`pag-${packId}`} inputMode="decimal" className="h-9 w-32" value={valor} onChange={(e) => setValor(e.target.value)} /></div>
      <div><Label htmlFor={`met-${packId}`} className="text-xs">Método</Label><Input id={`met-${packId}`} className="h-9 w-36" value={metodo} onChange={(e) => setMetodo(e.target.value)} placeholder="MB Way, numerário…" /></div>
      <Button size="sm" onClick={save} disabled={saving} aria-label={`Registar pagamento de ${name}`}>{saving && <Loader2 className="w-4 h-4 animate-spin" />}Registar pagamento</Button>
    </div>
  );
};

const EditPedidoForm = ({ pedido, run, onSaved }: { pedido: Pedido; run: Run; onSaved: () => void }) => {
  const [f, setF] = useState<EditState>(() => toEditState(pedido));
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (key: keyof EditState) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [key]: event.target.value });
  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (saving) return;
    if (f.nome.trim().length < 2) return setError("Indica o nome completo do atleta.");
    if (!f.nascimento || new Date(f.nascimento + "T00:00:00") > new Date()) return setError("Indica uma data de nascimento válida.");
    if (idade(f.nascimento) < 18 && f.encarregado.trim().length < 2) return setError("O encarregado de educação é obrigatório para menores.");
    if (!/^\+?[\d\s]{9,20}$/.test(f.telemovel.trim())) return setError("Indica um número de telemóvel válido.");
    if (f.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) return setError("Indica um email válido.");
    setError(""); setSaving(true);
    const saved = await run(supabase.from("treino_pedidos").update({
      nome_atleta: f.nome.trim(), data_nascimento: f.nascimento, encarregado: f.encarregado.trim() || null,
      telemovel: f.telemovel.trim(), email: f.email.trim() || null, clube: f.clube.trim() || null,
      posicoes: textToList(f.posicoes), disponibilidade: parseDisponibilidade(f.disponibilidade), disponibilidade_notas: f.disponibilidadeNotas.trim() || null,
      objetivos: textToList(f.objetivos), objetivos_texto: f.objetivosTexto.trim() || null,
      atletas: f.atletas === "0" ? null : Number(f.atletas), grupo_formado: f.atletas !== "0" && Number(f.atletas) > 1 && f.grupo !== "0" ? f.grupo : null,
      pack: f.pack === "0" ? null : f.pack, notas_internas: f.notas.trim() || null,
    }).eq("id", pedido.id), "Pedido atualizado");
    setSaving(false);
    if (saved) onSaved();
  };

  return (
    <form onSubmit={save} className="grid sm:grid-cols-2 gap-4">
      <div><Label htmlFor="edit-nome">Nome do atleta *</Label><Input id="edit-nome" value={f.nome} onChange={set("nome")} maxLength={120} /></div>
      <div><Label htmlFor="edit-nascimento">Data de nascimento *</Label><Input id="edit-nascimento" type="date" value={f.nascimento} onChange={set("nascimento")} /></div>
      <div><Label htmlFor="edit-encarregado">Encarregado de educação</Label><Input id="edit-encarregado" value={f.encarregado} onChange={set("encarregado")} maxLength={120} /></div>
      <div><Label htmlFor="edit-telemovel">Telemóvel *</Label><Input id="edit-telemovel" value={f.telemovel} onChange={set("telemovel")} maxLength={20} /></div>
      <div><Label htmlFor="edit-email">Email</Label><Input id="edit-email" type="email" value={f.email} onChange={set("email")} maxLength={255} /></div>
      <div><Label htmlFor="edit-clube">Clube atual</Label><Input id="edit-clube" value={f.clube} onChange={set("clube")} maxLength={120} /></div>
      <div className="sm:col-span-2"><Label htmlFor="edit-posicoes">Posições (separadas por vírgulas)</Label><Input id="edit-posicoes" value={f.posicoes} onChange={set("posicoes")} /></div>
      <div className="sm:col-span-2"><Label htmlFor="edit-disponibilidade">Disponibilidade (ex.: Segunda-feira (depois das 18h); Sábado (manhã))</Label><Textarea id="edit-disponibilidade" value={f.disponibilidade} onChange={set("disponibilidade")} rows={2} /></div>
      <div className="sm:col-span-2"><Label htmlFor="edit-disponibilidade-notas">Informações adicionais de disponibilidade</Label><Textarea id="edit-disponibilidade-notas" value={f.disponibilidadeNotas} onChange={set("disponibilidadeNotas")} maxLength={1000} rows={2} /></div>
      <div className="sm:col-span-2"><Label htmlFor="edit-objetivos">Componentes de treino (separadas por vírgulas)</Label><Textarea id="edit-objetivos" value={f.objetivos} onChange={set("objetivos")} rows={2} /></div>
      <div className="sm:col-span-2"><Label htmlFor="edit-objetivos-texto">Objetivos do atleta</Label><Textarea id="edit-objetivos-texto" value={f.objetivosTexto} onChange={set("objetivosTexto")} maxLength={2000} rows={3} /></div>
      <div><Label>Modalidade</Label><Select value={f.atletas} onValueChange={(value) => setF({ ...f, atletas: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="0">Não indicada</SelectItem>{[1, 2, 3, 4, 5].map((n) => <SelectItem key={n} value={String(n)}>{n === 1 ? "Treino individual — 1 atleta" : `Grupo de ${n} atletas`}</SelectItem>)}</SelectContent></Select></div>
      <div><Label>Pack pretendido</Label><Select value={f.pack} onValueChange={(value) => setF({ ...f, pack: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="0">Não indicado</SelectItem>{Object.entries(PACK_LABEL).map(([value, label]) => <SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div>
      {Number(f.atletas) > 1 && <div className="sm:col-span-2"><Label>Grupo</Label><Select value={f.grupo} onValueChange={(value) => setF({ ...f, grupo: value })}><SelectTrigger><SelectValue /></SelectTrigger><SelectContent><SelectItem value="0">Não indicado</SelectItem><SelectItem value="formado">Já tem o grupo formado</SelectItem><SelectItem value="informacoes">Quer informações sobre esta possibilidade</SelectItem></SelectContent></Select></div>}
      <div className="sm:col-span-2"><Label htmlFor="edit-notas">Observações internas</Label><Textarea id="edit-notas" value={f.notas} onChange={set("notas")} rows={3} /></div>
      {error && <p role="alert" className="sm:col-span-2 text-sm text-destructive">{error}</p>}
      <div className="sm:col-span-2 flex justify-end"><Button type="submit" disabled={saving}>{saving && <Loader2 className="w-4 h-4 animate-spin" />}Guardar alterações</Button></div>
    </form>
  );
};

export default TreinoPedidosTable;
