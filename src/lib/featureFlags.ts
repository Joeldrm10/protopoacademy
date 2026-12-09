/**
 * Feature flags for temporarily enabling/disabling site sections.
 *
 * NOTE: Para reativar treinos individuais e de grupo no futuro,
 * basta colocar SHOW_INDIVIDUAL_GROUP_TRAININGS = true.
 * Todo o código continua presente — apenas oculto via esta flag.
 */
export const SHOW_INDIVIDUAL_GROUP_TRAININGS = false;

/**
 * Estado pós-evento: o Footcamp Verão 2026 terminou a 31 de julho de 2026.
 * Com esta flag a true:
 *  - o formulário de inscrição fica desativado (página /marcar mostra "Inscrições encerradas");
 *  - todos os CTAs de inscrição passam a "Quero saber da próxima edição" (WhatsApp);
 *  - textos de "Inscrições abertas" / "Vagas limitadas" passam a estado concluído.
 * Para abrir a próxima edição: colocar a false (nada é apagado).
 */
export const FOOTCAMP_ENCERRADO = true;

/** Fim do Footcamp Outono 2026: 21/11/2026 00:00 em Portugal (UTC+0 em novembro). */
export const AUTUMN_END_UTC = Date.parse("2026-11-21T00:00:00Z");
export const isAutumnConcluded = (now: number = Date.now()) => now >= AUTUMN_END_UTC;
export const AUTUMN_CONCLUDED = isAutumnConcluded();
export const AUTUMN_STATUS_LABEL = AUTUMN_CONCLUDED ? "Footcamp Outono 2026 concluído" : "Footcamp Outono 2026 — A decorrer";
export const AUTUMN_EDITION_SHORT = AUTUMN_CONCLUDED ? "Edição concluída" : "Edição a decorrer";
export const AUTUMN_MAIN_MESSAGE = AUTUMN_CONCLUDED
  ? "Obrigado a todos os atletas e famílias que fizeram parte do Footcamp Outono 2026!"
  : "O Footcamp de Outono já começou! De 16 a 20 de novembro, os nossos atletas vivem uma semana de aprendizagem, evolução e paixão pelo futebol.";
