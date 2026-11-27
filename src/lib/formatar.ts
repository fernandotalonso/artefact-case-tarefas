/**
 * Formata o timestamp em pt-BR com timezone explícito e fixo.
 * O timezone fixo evita divergência entre servidor (SSR) e navegador
 * na hidratação, o que causaria erro de mismatch no React.
 */
const formatador = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export function formatarData(timestamp: number): string {
  return formatador.format(new Date(timestamp));
}
