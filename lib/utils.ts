import type { DocData } from "./types";

const MONTHS = [
  "janeiro", "fevereiro", "março", "abril",
  "maio", "junho", "julho", "agosto",
  "setembro", "outubro", "novembro", "dezembro",
];

export function formatBrazilianDate(date: Date): string {
  return `Rio de Janeiro, ${date.getDate()} de ${MONTHS[date.getMonth()]} de ${date.getFullYear()}.`;
}

export function resolveDate(doc: DocData): string {
  if (doc.dateMode === "hidden") return "";
  if (doc.dateMode === "manual" && doc.customDate) {
    const parts = doc.customDate.split("-");
    const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
    return formatBrazilianDate(d);
  }
  return formatBrazilianDate(new Date());
}

export function resolveTokens(text: string, doc: DocData): string {
  const date = resolveDate(doc);
  return text
    .replace(/\{recipient_name\}/g, doc.recipientName || "{recipient_name}")
    .replace(/\{course_name\}/g, doc.courseName || "{course_name}")
    .replace(/\{date\}/g, date)
    .replace(/\{signer_name\}/g, doc.signerName || "{signer_name}")
    .replace(/\{signer_role\}/g, doc.signerRole || "{signer_role}")
    .replace(/\{recipient_id\}/g, doc.recipientId || "");
}

export function hasUnresolvedTokens(text: string): boolean {
  return /\{[a-z_]+\}/.test(text);
}

export function generateFilename(doc: DocData): string {
  const normalize = (s: string) =>
    s.toLowerCase()
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .replace(/\s+/g, "-")
      .slice(0, 40);

  const d = new Date();
  const dateStr = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const name = normalize(doc.recipientName || "sem-nome");

  if (doc.docType === "certificate") {
    const course = normalize(doc.courseName || "sem-curso");
    return `certificado_${name}_${course}_${dateStr}.${doc.exportFormat}`;
  }
  return `declaracao_${name}_${dateStr}.${doc.exportFormat}`;
}

export function getCharLimit(doc: DocData): number {
  return doc.orientation === "landscape" ? 620 : 520;
}
