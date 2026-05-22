"use client";

import type { DocData } from "@/lib/types";

interface Props {
  doc: DocData;
}

function NodeBox({ label, sub, active }: { label: string; sub?: string; active?: boolean }) {
  return (
    <div
      className={`border rounded px-3 py-2 flex flex-col gap-0.5 min-w-[100px] ${
        active
          ? "border-white/30 bg-white/8"
          : "border-white/10 bg-white/3"
      }`}
    >
      <span className="text-[10px] font-medium text-white/60 tracking-wide">{label}</span>
      {sub && <span className="text-[9px] text-white/30">{sub}</span>}
    </div>
  );
}

function Connector() {
  return (
    <svg width="40" height="20" className="shrink-0">
      <path
        d="M 0 10 C 20 10, 20 10, 40 10"
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="1"
        fill="none"
      />
    </svg>
  );
}

function Arrow() {
  return (
    <svg width="50" height="20" className="shrink-0">
      <path
        d="M 0 10 C 25 10, 25 10, 40 10"
        stroke="rgba(255,255,255,0.15)"
        strokeWidth="1"
        fill="none"
      />
      <polygon points="40,7 50,10 40,13" fill="rgba(255,255,255,0.25)" />
    </svg>
  );
}

export default function NodeCanvas({ doc }: Props) {
  return (
    <div className="shrink-0 border-t border-white/8 bg-[#0a0a0a] px-6 py-3 overflow-x-auto">
      <p className="text-[9px] tracking-[0.2em] uppercase text-white/20 mb-2 font-medium">
        Node Pipeline
      </p>
      <div className="flex items-center gap-1 min-w-max">
        {/* Input nodes */}
        <NodeBox
          label="Doc Type"
          sub={doc.docType === "certificate" ? "Certificado" : "Declaração"}
          active
        />
        <Connector />
        <NodeBox
          label="Orientação"
          sub={doc.orientation === "landscape" ? "Horizontal A4" : "Vertical A4"}
          active
        />
        <Connector />
        <NodeBox
          label="Texto"
          sub={doc.bodyText.length > 0 ? `${doc.bodyText.length} chars` : "vazio"}
          active={doc.bodyText.length > 0}
        />
        <Connector />
        <NodeBox
          label="Destinatário"
          sub={doc.recipientName || "—"}
          active={!!doc.recipientName}
        />
        <Connector />
        <NodeBox
          label="Data"
          sub={doc.dateMode === "auto" ? "Hoje" : doc.dateMode === "manual" ? "Manual" : "Oculta"}
          active
        />
        <Connector />
        <NodeBox
          label="Assinatura"
          sub={doc.signatureUrl ? "PNG carregado" : "sem upload"}
          active={!!doc.signatureUrl}
        />

        {/* Merge into template */}
        <div className="mx-2 flex flex-col gap-1">
          <svg width="60" height="60">
            <path d="M 0 10 C 30 10, 30 30, 60 30" stroke="rgba(255,255,255,0.15)" strokeWidth="1" fill="none" />
            <path d="M 0 20 C 30 20, 30 30, 60 30" stroke="rgba(255,255,255,0.12)" strokeWidth="1" fill="none" />
            <path d="M 0 30 C 30 30, 30 30, 60 30" stroke="rgba(255,255,255,0.1)" strokeWidth="1" fill="none" />
            <path d="M 0 40 C 30 40, 30 30, 60 30" stroke="rgba(255,255,255,0.08)" strokeWidth="1" fill="none" />
            <path d="M 0 50 C 30 50, 30 30, 60 30" stroke="rgba(255,255,255,0.06)" strokeWidth="1" fill="none" />
          </svg>
        </div>

        <NodeBox
          label="Template"
          sub="Osllo v1"
          active
        />
        <Arrow />
        <NodeBox
          label="Preview"
          sub="Ao vivo"
          active
        />
        <Arrow />
        <NodeBox
          label="Export"
          sub={doc.exportFormat.toUpperCase() + " " + doc.exportQuality + "dpi"}
          active
        />
      </div>
    </div>
  );
}
