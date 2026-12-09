export type PackTipo = "avulso" | "pack5" | "pack10";

export const PRECO_POR_ATLETA: Record<number, number> = { 1: 20, 2: 18, 3: 16, 4: 14, 5: 12 };
export const PACKS: { value: PackTipo; label: string; sessoes: number; desconto: number }[] = [
  { value: "avulso", label: "Uma sessão", sessoes: 1, desconto: 0 },
  { value: "pack5", label: "Pack de 5 treinos", sessoes: 5, desconto: 0.15 },
  { value: "pack10", label: "Pack de 10 treinos", sessoes: 10, desconto: 0.2 },
];

export function treinoPreco(atletas: number, pack: PackTipo) {
  const p = PACKS.find((x) => x.value === pack)!;
  const porSessao = PRECO_POR_ATLETA[atletas];
  if (!porSessao) throw new Error("Número de atletas inválido");
  const totalSessao = atletas * porSessao;
  const original = totalSessao * p.sessoes;
  const total = Math.round(original * (1 - p.desconto));
  return {
    sessoes: p.sessoes,
    desconto: p.desconto,
    totalSessao,
    original,
    total,
    poupanca: original - total,
    porAtleta: total / atletas,
    porAtletaSessao: total / atletas / p.sessoes,
  };
}

export const eur = (v: number) =>
  new Intl.NumberFormat("pt-PT", { style: "currency", currency: "EUR", maximumFractionDigits: Number.isInteger(v) ? 0 : 2 }).format(v);

export const POSICOES = ["Guarda-redes", "Defesa central", "Lateral", "Médio", "Extremo", "Avançado", "Ainda sem posição definida"];
export const DIAS = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];
export const OBJETIVOS = ["Técnica individual", "Passe e receção", "Condução de bola", "Drible e situações de 1x1", "Finalização", "Pé não dominante", "Velocidade e agilidade", "Coordenação motora", "Posicionamento", "Tomada de decisão", "Confiança com bola", "Treino específico de guarda-redes", "Desenvolvimento global", "Potência", "Força", "Resistência", "Aceleração", "Explosividade", "Equilíbrio", "Mobilidade", "Mudança de direção", "Capacidade de salto", "Outro"];

export const ESTADOS_PEDIDO: Record<string, string> = { novo: "Pendente", contactado: "Contactado", aguardar: "A aguardar confirmação", confirmado: "Confirmado", concluido: "Concluído", cancelado: "Cancelado" };
export const ESTADO_OPCOES = ["novo", "contactado", "confirmado", "cancelado"];
export const ESTADOS_SESSAO: Record<string, string> = { agendado: "Agendado", realizado: "Realizado", cancelado: "Cancelado", reagendado: "Reagendado" };
export const PACK_LABEL: Record<string, string> = { avulso: "Uma sessão", pack5: "Pack de 5 treinos", pack10: "Pack de 10 treinos" };

export function estadoPagamento(total: number, pago: number) {
  if (pago <= 0) return "Por pagar";
  if (pago < total) return "Parcialmente pago";
  return "Pago";
}

export function idade(dataNascimento: string, hoje = new Date()) {
  const d = new Date(dataNascimento + "T00:00:00");
  let a = hoje.getFullYear() - d.getFullYear();
  const m = hoje.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < d.getDate())) a--;
  return a;
}

export type Disponibilidade = { dia: string; horario: string }[];
export const formatDisponibilidade = (d: unknown) =>
  Array.isArray(d) ? (d as Disponibilidade).map((x) => `${x.dia}${x.horario ? ` (${x.horario})` : ""}`).join("; ") : "";

export type TreinoWhatsAppData = {
  nome: string; nascimento: string; encarregado: string; telemovel: string; email: string; clube: string;
  posicoes: string[]; disponibilidade: Disponibilidade; disponibilidadeNotas: string; objetivos: string[]; objetivosTexto: string;
  atletas: number | null; grupo: string; pack: PackTipo | null;
};

export function buildTreinoWhatsAppMessage(data: TreinoWhatsAppData) {
  const fallback = (value: string) => value.trim() || "Não indicado";
  const nascimento = data.nascimento ? new Date(`${data.nascimento}T00:00:00`).toLocaleDateString("pt-PT") : "Não indicada";
  const modalidade = data.atletas
    ? `${data.atletas === 1 ? "Treino individual — 1 atleta" : `Treino em grupo — ${data.atletas} atletas`}${data.atletas > 1 && data.grupo === "formado" ? " — grupo já formado" : data.atletas > 1 && data.grupo === "informacoes" ? " — pretende informações sobre o grupo" : ""}`
    : "Não indicada";
  const valor = data.atletas && data.pack ? eur(treinoPreco(data.atletas, data.pack).total) : "A definir";
  const disp = formatDisponibilidade(data.disponibilidade) || "Não indicados";
  return [
    "⚽ *PROTOPO ACADEMY*", "",
    "*NOVA INSCRIÇÃO — TREINOS INDIVIDUAIS*", "",
    "👤 *DADOS DO ATLETA*", "",
    `Nome: ${fallback(data.nome)}`,
    `Data de nascimento: ${nascimento}`,
    `Idade: ${data.nascimento ? `${idade(data.nascimento)} anos` : "Não indicada"}`,
    `Clube atual: ${fallback(data.clube)}`,
    `Posição: ${data.posicoes.length ? data.posicoes.join(", ") : "Não indicada"}`, "",
    "👨‍👩‍👦 *ENCARREGADO DE EDUCAÇÃO*", "",
    `Nome: ${fallback(data.encarregado)}`,
    `Telemóvel: ${fallback(data.telemovel)}`,
    `Email: ${fallback(data.email)}`, "",
    "📅 *DISPONIBILIDADE*", "",
    `Dias disponíveis: ${disp}`,
    `Informações adicionais: ${fallback(data.disponibilidadeNotas)}`, "",
    "🎯 *OBJETIVOS DE TREINO*", "",
    `Componentes que pretende treinar: ${data.objetivos.length ? data.objetivos.join(", ") : "Não indicados"}`,
    `Principais objetivos: ${fallback(data.objetivosTexto)}`, "",
    "⚽ *MODALIDADE DE TREINO*", "",
    `Modalidade: ${modalidade}`,
    `Pack escolhido: ${data.pack ? PACK_LABEL[data.pack] : "Não indicado"}`,
    `Valor total: ${valor}`,
  ].join("\n");
}
