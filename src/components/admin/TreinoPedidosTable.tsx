import { useMemo, useState } from "react";
import { Loader2, MessageCircle, Pencil, Search } from "lucide-react";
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

const TreinoPedidosTable = ({ pedidos, packs, pagamentos, run }: { pedidos: Pedido[]; packs: Pack[]; pagamentos: Pagamento[]; run: Run }) => {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("todos");
  const [editing, setEditing] = useState<Pedido | null>(null);
  const filtered = useMemo(() => {
    const query = normalize(search.trim());
    return pedidos.filter((p) => {
      if (status !== "todos" && p.estado !== status) return false;
      if (!query) return true;
      return normalize([p.nome_atleta, p.encarregado ?? "", p.telemovel, p.email ?? "", p.clube ?? "", p.posicoes.join(" ")].join(" ")).includes(query);
    });
  }, [pedidos, search, status]);

  const financial = (p: Pedido) => {
    const own = packs.filter((pack) => pack.pedido_id === p.id);
    const total = own.reduce((sum, pack) => sum + Number(pack.valor_total), 0);
    const paid = pagamentos.filter((payment) => own.some((pack) => pack.id === payment.pack_id)).reduce((sum, payment) => sum + Number(payment.valor), 0);
    return {
      value: own.length ? total : p.valor_estimado != null ? Number(p.valor_estimado) : null,
      payment: own.length ? estadoPagamento(total, paid) : "Sem pack atribuído",
    };
  };

  return (
    <div className="space-y-4">
      <div className="bg-card border border-border rounded-xl p-4 flex flex-col md:flex-row gap-3 md:items-end">
        <div className="flex-1">
          <Label htmlFor="treino-search">Pesquisar atleta</Label>
          <div className="relative mt-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <Input id="treino-search" className="pl-9" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Nome, encarregado, contacto, email ou clube" />
          </div>
        </div>
        <div className="md:w-56">
          <Label htmlFor="treino-status-filter">Filtrar por estado</Label>
          <Select value={status} onValueChange={setStatus}>
            <SelectTrigger id="treino-status-filter" className="mt-1"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="todos">Todos os estados</SelectItem>
              {ESTADO_OPCOES.map((value) => <SelectItem key={value} value={value}>{ESTADOS_PEDIDO[value]}</SelectItem>)}
              {status === "aguardar" && <SelectItem value="aguardar">A aguardar confirmação</SelectItem>}
            </SelectContent>
          </Select>
        </div>
        {(search || status !== "todos") && <Button variant="outline" onClick={() => { setSearch(""); setStatus("todos"); }}>Limpar filtros</Button>}
      </div>

      <p className="text-sm text-muted-foreground">{filtered.length} de {pedidos.length} pedidos</p>
      <div className="bg-card border border-border rounded-xl overflow-x-auto">
        <table className="w-full min-w-[2300px] text-sm text-left">
          <thead className="bg-secondary text-muted-foreground">
            <tr>{["Data do pedido", "Nome do atleta", "Idade", "Encarregado de educação", "Telemóvel", "Email", "Clube", "Posição", "Disponibilidade", "Componentes de treino", "Objetivos", "Modalidade", "Pack pretendido", "Valor", "Estado do pagamento", "Estado da marcação", "Observações", "Ações"].map((heading) => <th key={heading} className="px-3 py-3 font-heading uppercase tracking-wide text-xs whitespace-nowrap">{heading}</th>)}</tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((p) => {
              const money = financial(p);
              return (
                <tr key={p.id} className="align-top text-foreground">
                  <td className="px-3 py-3 whitespace-nowrap">{fmtDate(p.created_at.slice(0, 10))}</td>
                  <td className="px-3 py-3 font-semibold min-w-44">{p.nome_atleta}</td>
                  <td className="px-3 py-3">{idade(p.data_nascimento)} anos</td>
                  <td className="px-3 py-3 min-w-40">{p.encarregado || "—"}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{p.telemovel}</td>
                  <td className="px-3 py-3">{p.email || "—"}</td>
                  <td className="px-3 py-3">{p.clube || "—"}</td>
                  <td className="px-3 py-3 min-w-44">{p.posicoes.join(", ") || "—"}</td>
                  <td className="px-3 py-3 min-w-52">{[formatDisponibilidade(p.disponibilidade), p.disponibilidade_notas].filter(Boolean).join(" — ") || "—"}</td>
                  <td className="px-3 py-3 min-w-52">{p.objetivos.join(", ") || "—"}</td>
                  <td className="px-3 py-3 min-w-52">{p.objetivos_texto || "—"}</td>
                  <td className="px-3 py-3 min-w-40">{p.atletas ? (p.atletas === 1 ? "Individual" : `Grupo de ${p.atletas}${p.grupo_formado === "formado" ? " — grupo formado" : p.grupo_formado ? " — quer informações" : ""}`) : "Não indicada"}</td>
                  <td className="px-3 py-3">{p.pack ? PACK_LABEL[p.pack] : "Não indicado"}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{money.value != null ? eur(money.value) : "—"}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{money.payment}</td>
                  <td className="px-3 py-3 min-w-52">
                    <Select value={p.estado} onValueChange={(value) => run(supabaseUpdateEstado(p.id, value), "Estado atualizado")}>
                      <SelectTrigger aria-label={`Estado de ${p.nome_atleta}`}><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {ESTADO_OPCOES.map((value) => <SelectItem key={value} value={value}>{ESTADOS_PEDIDO[value]}</SelectItem>)}
                        {p.estado === "aguardar" && <SelectItem value="aguardar">A aguardar confirmação</SelectItem>}
                      </SelectContent>
                    </Select>
                  </td>
                  <td className="px-3 py-3 min-w-52">{p.notas_internas || "—"}</td>
                  <td className="px-3 py-3">
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline" aria-label={`Editar pedido de ${p.nome_atleta}`} onClick={() => setEditing(p)}><Pencil className="w-4 h-4" /></Button>
                      <Button size="sm" variant="outline" asChild><a href={contactUrl(p.telemovel, p.nome_atleta)} target="_blank" rel="noopener noreferrer" aria-label={`Contactar ${p.nome_atleta} pelo WhatsApp`}><MessageCircle className="w-4 h-4" /></a></Button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {filtered.length === 0 && <tr><td colSpan={18} className="px-4 py-10 text-center text-muted-foreground">Nenhum pedido corresponde à pesquisa.</td></tr>}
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
