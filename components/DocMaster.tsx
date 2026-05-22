"use client";

import { useState, useRef, useCallback } from "react";
import LeftPanel from "./LeftPanel";
import DocumentPreview from "./DocumentPreview";
import RightPanel from "./RightPanel";
import NodeCanvas from "./NodeCanvas";
import type { DocData } from "@/lib/types";

const defaultDoc: DocData = {
  docType: "certificate",
  orientation: "landscape",
  subject: "",
  bodyText:
    "Certificamos que {recipient_name} participou do evento {course_name}, promovido pela Osllo Mídia, com carga horária de 6 horas.",
  recipientName: "",
  recipientId: "",
  courseName: "",
  dateMode: "auto",
  customDate: "",
  signerName: "",
  signerRole: "",
  signatureUrl: null,
  signatureScale: 100,
  exportFormat: "pdf",
  exportQuality: 300,
};

export default function DocMaster() {
  const [doc, setDoc] = useState<DocData>(defaultDoc);
  const previewRef = useRef<HTMLDivElement>(null);

  const update = useCallback((patch: Partial<DocData>) => {
    setDoc((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <div className="flex flex-col h-screen bg-[#0d0d0d] text-white overflow-hidden">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-white/10 shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-white font-semibold tracking-[0.2em] text-sm uppercase">
            DocMachine
          </span>
          <span className="text-[10px] tracking-widest uppercase px-2 py-0.5 rounded-full border"
            style={{ color: "#FA3738", borderColor: "#FA3738", opacity: 0.8 }}>
            Osllo Work
          </span>
          <span className="text-[10px] text-white/20 tracking-widest uppercase">
            Editor Avançado
          </span>
        </div>
        <div className="flex items-center gap-2 text-xs text-white/40">
          <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block"></span>
          Pronto
        </div>
      </header>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left panel */}
        <LeftPanel doc={doc} update={update} />

        {/* Center: preview + node canvas */}
        <div className="flex flex-col flex-1 overflow-hidden">
          {/* Document preview */}
          <div className="flex-1 flex items-center justify-center bg-[#111] overflow-auto p-8">
            <DocumentPreview doc={doc} previewRef={previewRef} />
          </div>

          {/* Node canvas strip */}
          <NodeCanvas doc={doc} />
        </div>

        {/* Right panel */}
        <RightPanel doc={doc} update={update} previewRef={previewRef} />
      </div>
    </div>
  );
}
