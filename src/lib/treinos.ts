export type PackTipo = "avulso" | "pack5" | "pack10";

export const PRECO_POR_ATLETA: Record<number, number> = { 1: 20, 2: 18, 3: 16, 4: 14, 5: 12 };
export const PACKS: { value: PackTipo; label: string; sessoes: number; desconto: number }[] = [
  { value: "avulso", label: "Treino avulso", sessoes: 1, desconto: 0 },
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

export const POSICOES = ["Guarda-redes", "Defesa central", "Lateral direito", "Lateral esquerdo", "Médio", "Extremo", "Avançado", "Ainda sem posição definida"];
export const DIAS = ["Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado", "Domingo"];
export const OBJETIVOS = ["Técnica individual", "Passe e receção", "Condução de bola", "Drible e situações de 1x1", "Finalização", "Pé não dominante", "Velocidade e agilidade", "Coordenação motora", "Posicionamento", "Tomada de decisão", "Confiança com bola", "Treino específico de guarda-redes", "Desenvolvimento global", "Potência", "Força", "Resistência", "Aceleração", "Explosividade", "Equilíbrio", "Mobilidade", "Mudança de direção", "Capacidade de salto", "Outro"];

export const ESTADOS_PEDIDO: Record<string, string> = { novo: "Novo pedido", contactado: "Contactado", aguardar: "A aguardar confirmação", confirmado: "Confirmado", cancelado: "Cancelado" };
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
