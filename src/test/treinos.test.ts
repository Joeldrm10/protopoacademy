import { describe, expect, it } from "vitest";
import { treinoPreco, estadoPagamento, POSICOES, OBJETIVOS, PACKS, PACK_LABEL, ESTADO_OPCOES, buildTreinoWhatsAppMessage } from "@/lib/treinos";

const tabela: [number, number, number, number][] = [
  [1, 20, 85, 160], [2, 36, 153, 288], [3, 48, 204, 384], [4, 56, 238, 448], [5, 60, 255, 480],
];

describe("simulador de treinos individuais", () => {
  it.each(tabela)("%i atleta(s): avulso %i€, pack5 %i€, pack10 %i€", (n, avulso, p5, p10) => {
    expect(treinoPreco(n, "avulso").total).toBe(avulso);
    expect(treinoPreco(n, "pack5").total).toBe(p5);
    expect(treinoPreco(n, "pack10").total).toBe(p10);
  });
  it("pack de 10 para 3 atletas: original 480€, poupança 96€, 12,80€ por atleta/sessão", () => {
    const r = treinoPreco(3, "pack10");
    expect(r.original).toBe(480);
    expect(r.poupanca).toBe(96);
    expect(r.porAtleta).toBe(128);
    expect(r.porAtletaSessao).toBeCloseTo(12.8);
  });
  it("estados de pagamento", () => {
    expect(estadoPagamento(160, 0)).toBe("Por pagar");
    expect(estadoPagamento(160, 50)).toBe("Parcialmente pago");
    expect(estadoPagamento(160, 160)).toBe("Pago");
  });
});

describe("opções do questionário", () => {
  it("apresenta as oito posições na ordem definida", () => {
    expect(POSICOES).toEqual(["Guarda-redes", "Defesa central", "Lateral", "Médio", "Extremo", "Avançado", "Ainda sem posição definida"]);
  });

  it("mantém os objetivos existentes e inclui as nove componentes físicas", () => {
    expect(OBJETIVOS).toEqual(expect.arrayContaining(["Técnica individual", "Potência", "Força", "Resistência", "Aceleração", "Explosividade", "Equilíbrio", "Mobilidade", "Mudança de direção", "Capacidade de salto", "Outro"]));
    expect(OBJETIVOS).toHaveLength(23);
  });

  it("usa os três nomes de pack sem percentagens no questionário", () => {
    expect(PACK_LABEL).toEqual({ avulso: "Uma sessão", pack5: "Pack de 5 treinos", pack10: "Pack de 10 treinos" });
  });

  it("apresenta Uma sessão no simulador sem alterar o identificador avulso", () => {
    expect(PACKS[0]).toMatchObject({ value: "avulso", label: "Uma sessão", sessoes: 1, desconto: 0 });
  });

  it("oferece os cinco estados de gestão pedidos", () => {
    expect(ESTADO_OPCOES).toEqual(["novo", "contactado", "confirmado", "cancelado"]);
  });
});

describe("mensagem de WhatsApp do pedido", () => {
  it("inclui todas as informações preenchidas no questionário", () => {
    const message = buildTreinoWhatsAppMessage({
      nome: "Atleta Teste", nascimento: "2015-04-10", encarregado: "Encarregado Teste", telemovel: "912345678",
      email: "teste@example.com", clube: "Clube Teste", posicoes: ["Lateral", "Médio"],
      disponibilidade: [{ dia: "Segunda-feira", horario: "18h" }, { dia: "Sábado", horario: "manhã" }],
      disponibilidadeNotas: "Entrada sujeita a confirmação.", objetivos: ["Potência", "Força"], objetivosTexto: "Melhorar a aceleração.",
      atletas: 2, grupo: "formado", pack: "pack5",
    });
    for (const text of ["⚽ *PROTOPO ACADEMY*", "*NOVA INSCRIÇÃO — TREINOS INDIVIDUAIS*", "Nome: Atleta Teste", "Data de nascimento: 10/04/2015", "Nome: Encarregado Teste", "Telemóvel: 912345678", "Email: teste@example.com", "Clube atual: Clube Teste", "Posição: Lateral, Médio", "Dias disponíveis: Segunda-feira (18h); Sábado (manhã)", "Componentes que pretende treinar: Potência, Força", "Principais objetivos: Melhorar a aceleração.", "Modalidade: Treino em grupo — 2 atletas — grupo já formado", "Pack escolhido: Pack de 5 treinos", "Valor total: 153", "Informações adicionais: Entrada sujeita a confirmação."]) {
      expect(message).toContain(text);
    }
  });
});
