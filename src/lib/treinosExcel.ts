import ExcelJS from "exceljs";

export type TreinoExportRow = {
  nome: string; idade: number | null; nascimento: Date | null; encarregado: string; telemovel: string; posicao: string; clube: string;
  disponibilidade: string; objetivos: string; modalidade: string; pack: string; total: number | null; pago: number | null; falta: number | null;
  estadoPagamento: string; realizados: number | null; restantes: number | null; estadoPedido: string;
};

const COLS: [keyof TreinoExportRow, string, "date" | "eur" | "num" | "text"][] = [
  ["nome", "Nome do atleta", "text"], ["idade", "Idade", "num"], ["nascimento", "Data de nascimento", "date"], ["encarregado", "Encarregado de educação", "text"],
  ["telemovel", "Número de telemóvel", "text"], ["posicao", "Posição", "text"], ["clube", "Clube", "text"], ["disponibilidade", "Disponibilidade", "text"],
  ["objetivos", "Objetivos de treino", "text"], ["modalidade", "Modalidade de treino", "text"], ["pack", "Pack", "text"], ["total", "Valor total", "eur"],
  ["pago", "Valor pago", "eur"], ["falta", "Valor em falta", "eur"], ["estadoPagamento", "Estado do pagamento", "text"], ["realizados", "Treinos realizados", "num"],
  ["restantes", "Treinos restantes", "num"], ["estadoPedido", "Estado do pedido", "text"],
];

export async function buildTreinosExcel(rows: TreinoExportRow[]) {
  const wb = new ExcelJS.Workbook();
  const sheet = wb.addWorksheet("Treinos Individuais", { views: [{ state: "frozen", ySplit: 1 }] });
  const data = rows.map((r) => COLS.map(([k]) => r[k] ?? null));
  sheet.addTable({
    name: "TreinosIndividuais", ref: "A1", headerRow: true, style: { theme: "TableStyleLight1", showRowStripes: true },
    columns: COLS.map(([, h]) => ({ name: h, filterButton: true })),
    rows: data.length ? data : [COLS.map(() => null)],
  });
  COLS.forEach(([, h, t], i) => {
    const col = sheet.getColumn(i + 1);
    if (t === "date") col.numFmt = "dd/mm/yyyy";
    if (t === "eur") col.numFmt = '#,##0.00 "€"';
    const w = data.reduce((m, r) => Math.max(m, t === "date" ? 10 : String(r[i] ?? "").length), h.length);
    col.width = Math.min(Math.max(w + 3, 12), 60);
  });
  const head = sheet.getRow(1);
  head.height = 30;
  head.font = { name: "Arial", size: 11, bold: true, color: { argb: "FF111111" } };
  head.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFF2C230" } };
  head.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
  const buf = await wb.xlsx.writeBuffer();
  return new Blob([buf], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}
