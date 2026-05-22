"use client";

import { useRef } from "react";
import type { DocData } from "@/lib/types";
import { getCharLimit, resolveTokens } from "@/lib/utils";

interface Props {
  doc: DocData;
  update: (patch: Partial<DocData>) => void;
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-b border-white/8 pb-5 mb-1">
      <p className="text-[10px] tracking-[0.2em] uppercase text-white/40 mb-3 font-medium">{title}</p>
      {children}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <p className="text-[11px] text-white/50 mb-1">{children}</p>;
}

function Input({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <input
      className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-white/30 transition-colors"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
    />
  );
}

export default function LeftPanel({ doc, update }: Props) {
  const fileRef = useRef<HTMLInputElement>(null);
  const resolvedText = resolveTokens(doc.bodyText, doc);
  const charLimit = getCharLimit(doc);
  const isOverflow = resolvedText.length > charLimit;

  const handleSignatureUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    update({ signatureUrl: url });
  };

  return (
    <aside className="w-72 shrink-0 border-r border-white/8 overflow-y-auto bg-[#0d0d0d] flex flex-col">
      <div className="p-5 flex flex-col gap-5">

        {/* Doc Type */}
        <Section title="Tipo de documento">
          <div className="grid grid-cols-2 gap-2">
            {(["certificate", "declaration"] as const).map((t) => (
              <button
                key={t}
                onClick={() =>
                  update({
                    docType: t,
                    orientation: t === "certificate" ? "landscape" : "portrait",
                  })
                }
                className={`py-2 rounded text-xs font-medium tracking-wide transition-all ${
                  doc.docType === t
                    ? "bg-white text-black"
                    : "bg-white/5 text-white/50 hover:bg-white/10"
                }`}
              >
                {t === "certificate" ? "Certificado" : "Declaração"}
              </button>
            ))}
          </div>
        </Section>

        {/* Orientation */}
        <Section title="Orientação">
          <div className="grid grid-cols-2 gap-2">
            {(["landscape", "portrait"] as const).map((o) => (
              <button
                key={o}
                onClick={() => update({ orientation: o })}
                className={`py-2 rounded text-xs font-medium tracking-wide transition-all flex flex-col items-center gap-1.5 ${
                  doc.orientation === o
                    ? "bg-white text-black"
                    : "bg-white/5 text-white/50 hover:bg-white/10"
                }`}
              >
                <span
                  className={`border-2 ${doc.orientation === o ? "border-black" : "border-white/30"} rounded-sm`}
                  style={
                    o === "landscape"
                      ? { width: 24, height: 17 }
                      : { width: 17, height: 24 }
                  }
                />
                {o === "landscape" ? "Horizontal" : "Vertical"}
              </button>
            ))}
          </div>
        </Section>

        {/* Subject (declaration only) */}
        {doc.docType === "declaration" && (
          <Section title="Título da declaração">
            {/* Visual: prefix locked, only subject is editable */}
            <div className="flex items-center gap-0 rounded border border-white/10 overflow-hidden focus-within:border-white/30 transition-colors">
              <span className="px-3 py-2 text-sm text-white/25 bg-white/3 border-r border-white/10 whitespace-nowrap shrink-0 select-none">
                DECLARAÇÃO DE
              </span>
              <input
                className="flex-1 bg-transparent px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none min-w-0"
                value={doc.subject}
                onChange={(e) => update({ subject: e.target.value })}
                placeholder="PARTICIPAÇÃO EM EVENTO"
              />
            </div>
            <p className="text-[10px] text-white/25 mt-1.5">
              Edite apenas o assunto — o prefixo é fixo
            </p>
          </Section>
        )}

        {/* Body text */}
        <Section title="Texto principal">
          <textarea
            className={`w-full bg-white/5 border rounded px-3 py-2 text-sm text-white placeholder:text-white/20 focus:outline-none transition-colors resize-none h-36 leading-relaxed ${
              isOverflow ? "border-amber-500/60" : "border-white/10 focus:border-white/30"
            }`}
            value={doc.bodyText}
            onChange={(e) => update({ bodyText: e.target.value })}
            placeholder="Digite o texto do documento. Use {recipient_name}, {course_name}, {date}..."
          />
          <div className={`flex justify-between mt-1 text-[10px] ${isOverflow ? "text-amber-400" : "text-white/30"}`}>
            <span>{isOverflow ? "Texto excede o limite do layout" : "Use {tokens} para campos dinâmicos"}</span>
            <span>{resolvedText.length} / {charLimit}</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1">
            {["{recipient_name}", "{course_name}", "{date}", "{signer_name}"].map((token) => (
              <button
                key={token}
                onClick={() => update({ bodyText: doc.bodyText + token })}
                className="text-[10px] bg-white/5 hover:bg-white/10 border border-white/10 rounded px-1.5 py-0.5 text-white/40 hover:text-white/70 transition-colors"
              >
                {token}
              </button>
            ))}
          </div>
        </Section>

        {/* Recipient */}
        <Section title="Destinatário">
          <div className="flex flex-col gap-2">
            <div>
              <Label>Nome completo *</Label>
              <Input value={doc.recipientName} onChange={(v) => update({ recipientName: v })} placeholder="Maria Eduarda Toledo Zain" />
            </div>
            <div>
              <Label>CPF / Matrícula (opcional)</Label>
              <Input value={doc.recipientId} onChange={(v) => update({ recipientId: v })} placeholder="059.784.067-90" />
            </div>
            <div>
              <Label>Curso / Evento</Label>
              <Input value={doc.courseName} onChange={(v) => update({ courseName: v })} placeholder="Debriefing Mensal" />
            </div>
          </div>
        </Section>

        {/* Date */}
        <Section title="Data de emissão">
          <div className="flex flex-col gap-2">
            <div className="grid grid-cols-3 gap-1">
              {(["auto", "manual", "hidden"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => update({ dateMode: m })}
                  className={`py-1.5 rounded text-[11px] font-medium transition-all ${
                    doc.dateMode === m
                      ? "bg-white text-black"
                      : "bg-white/5 text-white/50 hover:bg-white/10"
                  }`}
                >
                  {m === "auto" ? "Hoje" : m === "manual" ? "Manual" : "Oculta"}
                </button>
              ))}
            </div>
            {doc.dateMode === "manual" && (
              <input
                type="date"
                className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 text-sm text-white focus:outline-none focus:border-white/30 transition-colors"
                value={doc.customDate}
                onChange={(e) => update({ customDate: e.target.value })}
              />
            )}
          </div>
        </Section>

        {/* Signature */}
        <Section title="Assinatura">
          <div className="flex flex-col gap-3">
            <div className="relative">
              <input
                ref={fileRef}
                type="file"
                accept="image/png"
                className="hidden"
                onChange={handleSignatureUpload}
              />
              <button
                onClick={() => fileRef.current?.click()}
                className="w-full border border-dashed border-white/20 rounded py-4 text-xs text-white/40 hover:border-white/40 hover:text-white/60 transition-colors flex flex-col items-center gap-1.5"
              >
                {doc.signatureUrl ? (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={doc.signatureUrl} alt="assinatura" className="h-10 object-contain" />
                    <span className="text-[10px] text-white/30">Clique para trocar</span>
                  </>
                ) : (
                  <>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                      <polyline points="17 8 12 3 7 8"/>
                      <line x1="12" y1="3" x2="12" y2="15"/>
                    </svg>
                    Upload PNG
                  </>
                )}
              </button>

              {/* Remove signature button */}
              {doc.signatureUrl && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    update({ signatureUrl: null });
                    if (fileRef.current) fileRef.current.value = "";
                  }}
                  title="Remover assinatura"
                  className="absolute top-2 right-2 w-6 h-6 flex items-center justify-center rounded bg-black/60 hover:bg-red-500/80 text-white/50 hover:text-white transition-all"
                >
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                    <line x1="18" y1="6" x2="6" y2="18"/>
                    <line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                </button>
              )}
            </div>

            {doc.signatureUrl && (
              <div>
                <Label>Escala: {doc.signatureScale}%</Label>
                <input
                  type="range"
                  min={50}
                  max={150}
                  value={doc.signatureScale}
                  onChange={(e) => update({ signatureScale: Number(e.target.value) })}
                  className="w-full accent-white"
                />
              </div>
            )}

            <div>
              <Label>Nome do responsável *</Label>
              <Input value={doc.signerName} onChange={(v) => update({ signerName: v })} placeholder="João Silva" />
            </div>
            <div>
              <Label>Cargo</Label>
              <Input value={doc.signerRole} onChange={(v) => update({ signerRole: v })} placeholder="Diretor de Criação" />
            </div>
          </div>
        </Section>

      </div>
    </aside>
  );
}
