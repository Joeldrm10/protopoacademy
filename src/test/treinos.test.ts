import { describe, expect, it } from "vitest";
import { treinoPreco, estadoPagamento, POSICOES, OBJETIVOS, PACK_LABEL } from "@/lib/treinos";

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
    expect(POSICOES).toEqual(["Guarda-redes", "Defesa central", "Lateral direito", "Lateral esquerdo", "Médio", "Extremo", "Avançado", "Ainda sem posição definida"]);
  });

  it("mantém os objetivos existentes e inclui as nove componentes físicas", () => {
    expect(OBJETIVOS).toEqual(expect.arrayContaining(["Técnica individual", "Potência", "Força", "Resistência", "Aceleração", "Explosividade", "Equilíbrio", "Mobilidade", "Mudança de direção", "Capacidade de salto", "Outro"]));
    expect(OBJETIVOS).toHaveLength(23);
  });

  it("usa os três nomes de pack sem percentagens no questionário", () => {
    expect(PACK_LABEL).toEqual({ avulso: "Uma sessão", pack5: "Pack de 5 treinos", pack10: "Pack de 10 treinos" });
  });
});
