"use client";

import { useState } from "react";
import type { RefObject } from "react";
import type { DocData } from "@/lib/types";
import { generateFilename, resolveTokens, resolveDate, hasUnresolvedTokens } from "@/lib/utils";

interface Props {
  doc: DocData;
  update: (patch: Partial<DocData>) => void;
  previewRef: RefObject<HTMLDivElement | null>;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-white/8 pb-5 mb-1">
      <p className="text-[10px] tracking-[0.2em] uppercase text-white/40 mb-3 font-medium">{title}</p>
      {children}
    </div>
  );
}

export default function RightPanel({ doc, update, previewRef }: Props) {
  const [exporting, setExporting] = useState(false);
  const filename = generateFilename(doc);
  const resolvedBody = resolveTokens(doc.bodyText, doc);
  const hasUnresolved = hasUnresolvedTokens(resolvedBody);
  const missingRequired =
    !doc.recipientName || !doc.signerName || !doc.bodyText;

  const canExport = !missingRequired && !hasUnresolved;

  const handleExport = async () => {
    if (!canExport || exporting) return;
    setExporting(true);

    const el = previewRef.current;
    if (!el) { setExporting(false); return; }

    // Ensure all custom fonts are fully loaded before capture
    await document.fonts.ready;

    const scale = doc.exportQuality === 300 ? 4 : 2;

    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(el, {
      scale,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      imageTimeout: 0,
      onclone: (clonedDoc) => {
        // Strip all stylesheets — html2canvas can't parse oklab() from Tailwind v4.
        // The preview renders exclusively via inline styles, so this is safe.
        clonedDoc.querySelectorAll("style, link[rel='stylesheet']").forEach((el) => el.remove());
        const style = clonedDoc.createElement("style");
        style.textContent = `
          @font-face { font-family:'InterTight'; src:url('/fonts/InterTight-Regular.ttf') format('truetype'); }
          @font-face { font-family:'VeryVogue'; src:url('/fonts/Very-Vogue-Text.otf') format('opentype'); }
        `;
        clonedDoc.head.appendChild(style);
      },
    });

    if (doc.exportFormat === "pdf") {
      const jsPDF = (await import("jspdf")).default;
      const isLandscape = doc.orientation === "landscape";

      const pdf = new jsPDF({
        orientation: isLandscape ? "landscape" : "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
      });

      const W = isLandscape ? 297 : 210;
      const H = isLandscape ? 210 : 297;

      pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, W, H, undefined, "FAST");
      const blob = pdf.output("blob");
      const url  = URL.createObjectURL(blob);
      const a    = document.createElement("a");
      a.href     = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 500);
    } else {
      const format  = doc.exportFormat === "jpg" ? "image/jpeg" : "image/png";
      const quality = doc.exportFormat === "jpg" ? 0.97 : 1.0;
      const dataUrl = canvas.toDataURL(format, quality);
      const a       = document.createElement("a");
      a.href        = dataUrl;
      a.download    = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    setExporting(false);
  };

  return (
    <aside className="w-64 shrink-0 border-l border-white/8 overflow-y-auto bg-[#0d0d0d] flex flex-col">
      <div className="p-5 flex flex-col gap-5">

        {/* Template info */}
        <Section title="Template ativo">
          <div className="space-y-2">
            <div className="border border-white/10 rounded p-3 bg-white/3">
              <p className="text-xs font-medium text-white/80 mb-1">
                {doc.docType === "certificate" ? "Certificado Osllo" : "Declaração Osllo"}
              </p>
              <p className="text-[10px] text-white/30">
                {doc.orientation === "landscape" ? "A4 Horizontal — 297×210mm" : "A4 Vertical — 210×297mm"}
              </p>
              <p className="text-[10px] text-white/30 mt-0.5">Versão 1.0</p>
            </div>
          </div>
        </Section>

        {/* Export format */}
        <Section title="Formato de exportação">
          <div className="grid grid-cols-3 gap-1 mb-3">
            {(["pdf", "png", "jpg"] as const).map((f) => (
              <button
                key={f}
                onClick={() => update({ exportFormat: f })}
                className={`py-1.5 rounded text-[11px] font-medium uppercase tracking-wider transition-all ${
                  doc.exportFormat === f
                    ? "bg-white text-black"
                    : "bg-white/5 text-white/50 hover:bg-white/10"
                }`}
              >
                {f}
              </button>
            ))}
          </div>

          <p className="text-[10px] text-white/40 mb-2">Qualidade</p>
          <div className="grid grid-cols-2 gap-1">
            {([150, 300] as const).map((q) => (
              <button
                key={q}
                onClick={() => update({ exportQuality: q })}
                className={`py-1.5 rounded text-[11px] font-medium transition-all ${
                  doc.exportQuality === q
                    ? "bg-white text-black"
                    : "bg-white/5 text-white/50 hover:bg-white/10"
                }`}
              >
                {q} dpi
              </button>
            ))}
          </div>
        </Section>

        {/* Filename preview */}
        <Section title="Nome do arquivo">
          <div className="bg-white/3 border border-white/10 rounded p-3">
            <p className="text-[10px] text-white/40 break-all font-mono leading-relaxed">
              {filename}
            </p>
          </div>
        </Section>

        {/* Validation */}
        <Section title="Verificação">
          <div className="flex flex-col gap-2">
            {[
              { label: "Nome do destinatário", ok: !!doc.recipientName },
              { label: "Nome do responsável", ok: !!doc.signerName },
              { label: "Texto preenchido", ok: !!doc.bodyText },
              { label: "Tokens resolvidos", ok: !hasUnresolved },
              { label: "Assinatura (opcional)", ok: !!doc.signatureUrl },
            ].map(({ label, ok }) => (
              <div key={label} className="flex items-center gap-2">
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                    ok ? "bg-emerald-400" : "bg-red-400/70"
                  }`}
                />
                <span className={`text-[11px] ${ok ? "text-white/50" : "text-red-400/70"}`}>
                  {label}
                </span>
              </div>
            ))}
          </div>
        </Section>

        {/* Export button */}
        <div className="flex flex-col gap-2">
          <button
            onClick={handleExport}
            disabled={!canExport || exporting}
            className={`w-full py-3 rounded text-sm font-medium tracking-wide transition-all flex items-center justify-center gap-2 ${
              canExport && !exporting
                ? "bg-white text-black hover:bg-white/90 active:scale-[0.98]"
                : "bg-white/10 text-white/30 cursor-not-allowed"
            }`}
          >
            {exporting ? (
              <>
                <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.3"/>
                  <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                </svg>
                Gerando {doc.exportFormat.toUpperCase()}...
              </>
            ) : canExport ? (
              `Exportar ${doc.exportFormat.toUpperCase()}`
            ) : (
              "Preencha os campos obrigatórios"
            )}
          </button>

          {!canExport && (
            <p className="text-[10px] text-white/25 text-center">
              Nome, responsável e texto são obrigatórios
            </p>
          )}
        </div>

        {/* Date preview */}
        {doc.dateMode !== "hidden" && (
          <div className="border-t border-white/8 pt-4">
            <p className="text-[10px] text-white/30 mb-1 tracking-wide">Data gerada</p>
            <p className="text-[11px] text-white/50 font-medium">
              {resolveDate(doc)}
            </p>
          </div>
        )}

      </div>
    </aside>
  );
}
