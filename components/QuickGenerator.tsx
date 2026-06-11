"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import DocumentPreview from "./DocumentPreview";
import BirthdaySection from "./BirthdaySection";
import type { DocData } from "@/lib/types";
import { resolveTokens, hasUnresolvedTokens, generateFilename } from "@/lib/utils";

const EMPTY_DOC: DocData = {
  docType: "certificate",
  orientation: "landscape",
  subject: "",
  bodyText: "",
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

type DocModel = "certificate" | "declaration" | "other" | "birthday";

export default function QuickGenerator() {
  const [model, setModel]           = useState<DocModel>("certificate");
  const [customModel, setCustomModel] = useState("");
  const [subject, setSubject]       = useState("");
  const [bodyText, setBodyText]     = useState("");
  const [recipientName, setRecipient] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [signerName, setSignerName] = useState("");
  const [signerRole, setSignerRole] = useState("");
  const [signatureUrl, setSignature] = useState<string | null>(null);
  const [dateMode, setDateMode]     = useState<"auto" | "manual">("auto");
  const [customDate, setCustomDate] = useState("");
  const [exportFormat, setFormat]     = useState<"pdf" | "png" | "jpg">("pdf");
  const [generating, setGenerating]   = useState(false);
  const [done, setDone]               = useState(false);

  const fileRef    = useRef<HTMLInputElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);


  const docType: DocData["docType"] =
    model === "other" || model === "birthday" ? "declaration" : model;

  const doc: DocData = {
    ...EMPTY_DOC,
    docType,
    orientation: model === "certificate" ? "landscape" : "portrait",
    subject: model === "declaration" ? subject : model === "other" ? customModel : "",
    bodyText,
    recipientName,
    recipientId,
    signerName,
    signerRole,
    signatureUrl,
    dateMode,
    customDate,
    exportFormat,
  };

  const resolvedBody  = resolveTokens(bodyText, doc);
  const hasUnresolved = hasUnresolvedTokens(resolvedBody);
  const canGenerate   = !!bodyText && !!signerName && !hasUnresolved;

  const handleSignature = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSignature(URL.createObjectURL(file));
  };

  const handleGenerate = async () => {
    if (!canGenerate || generating) return;
    setGenerating(true);
    setDone(false);

    await document.fonts.ready;

    const html2canvas = (await import("html2canvas")).default;
    const canvas = await html2canvas(previewRef.current!, {
      scale: 4,
      useCORS: true,
      allowTaint: true,
      backgroundColor: "#ffffff",
      logging: false,
      onclone: (clonedDoc) => {
        // html2canvas doesn't support oklab() (Tailwind v4 generates it).
        // Strip every stylesheet from the clone — the preview uses only inline styles.
        clonedDoc.querySelectorAll("style, link[rel='stylesheet']").forEach((el) => el.remove());
        // Re-inject only the custom fonts needed for capture.
        const style = clonedDoc.createElement("style");
        style.textContent = `
          @font-face { font-family:'InterTight'; src:url('/fonts/InterTight-Regular.ttf') format('truetype'); }
          @font-face { font-family:'VeryVogue'; src:url('/fonts/Very-Vogue-Text.otf') format('opentype'); }
        `;
        clonedDoc.head.appendChild(style);
      },
    });

    const filename = generateFilename(doc);

    if (exportFormat === "pdf") {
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
      // Use blob URL to force browser download instead of navigation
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
      const fmt     = exportFormat === "jpg" ? "image/jpeg" : "image/png";
      const dataUrl = canvas.toDataURL(fmt, 0.97);
      const a       = document.createElement("a");
      a.href        = dataUrl;
      a.download    = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }

    setGenerating(false);
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center relative overflow-hidden"
      style={{ backgroundColor: "#121212" }}
    >
      {/* Dot grid background */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(circle, #2a2a2a 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />

      {/* Header — logo + system name */}
      <div className="relative z-10 mb-10 flex flex-col items-center gap-3">
        {/* Osllo SVG logo in red */}
        <OslloLogoRed />
        <p
          style={{
            fontFamily: "'InterTight', Arial, sans-serif",
            fontSize: 9,
            letterSpacing: "0.35em",
            color: "#6A6A6A",
            textTransform: "uppercase",
          }}
        >
          Gerador Automático de Peças Visuais
        </p>
      </div>

      {/*
        Preview kept at z-index -1 behind the page UI.
        Must stay IN the viewport (not off-screen) so html2canvas renders it.
        The dark overlay card covers it visually for the user.
      */}
      <div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: -1,
          pointerEvents: "none",
        }}
      >
        <DocumentPreview doc={doc} previewRef={previewRef} theme="light" />
      </div>

      {/* Main card */}
      <div
        className="relative z-10 w-full max-w-[520px] mx-4"
        style={{
          backgroundColor: "#1A1A1A",
          border: "1px solid #2A2A2A",
          borderRadius: 6,
        }}
      >
        {/* Card header */}
        <div
          className="flex items-center justify-between px-6 py-4"
          style={{ borderBottom: "1px solid #2A2A2A" }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 1 }}>
            <span style={{
              fontFamily: "'InterTight', Arial, sans-serif",
              fontSize: 13, fontWeight: 700,
              letterSpacing: "0.12em", color: "#ECE8E0",
              textTransform: "uppercase",
            }}>
              DocMachine
            </span>
            <span style={{
              fontFamily: "'InterTight', Arial, sans-serif",
              fontSize: 9, letterSpacing: "0.2em",
              color: "#FA3738", textTransform: "uppercase",
            }}>
              Osllo Work
            </span>
          </div>
          <Link
            href="/editor"
            style={{
              fontFamily: "'InterTight', Arial, sans-serif",
              fontSize: 10,
              letterSpacing: "0.15em",
              color: "#6A6A6A",
              textTransform: "uppercase",
              textDecoration: "none",
            }}
            className="hover:text-white/60 transition-colors"
          >
            Editor Avançado →
          </Link>
        </div>

        <div className="flex flex-col px-6 py-6 gap-5">

          {/* Model selector */}
          <Field label="Modelo do documento">
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
              {(["certificate", "declaration", "birthday", "other"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setModel(m)}
                  style={{
                    fontFamily: "'InterTight', Arial, sans-serif",
                    fontSize: 11,
                    letterSpacing: "0.1em",
                    fontWeight: 600,
                    textTransform: "uppercase",
                    borderRadius: 4,
                    padding: "6px 14px",
                    border: "1px solid",
                    borderColor: model === m ? "#FA3738" : "#3A3A3A",
                    backgroundColor: model === m ? "#FA3738" : "transparent",
                    color: model === m ? "#ffffff" : "#6A6A6A",
                    cursor: "pointer",
                    transition: "all 120ms cubic-bezier(.2,.7,.1,1)",
                  }}
                >
                  {m === "certificate" ? "Certificado"
                    : m === "declaration" ? "Declaração"
                    : m === "birthday" ? "Aniversário"
                    : "Outro"}
                </button>
              ))}
            </div>

            {/* Custom model name */}
            {model === "other" && (
              <input
                style={inputStyle}
                placeholder="Nome do modelo (ex: Atestado, Termo...)"
                value={customModel}
                onChange={(e) => setCustomModel(e.target.value)}
              />
            )}

            {/* Declaration subject */}
            {model === "declaration" && (
              <div style={{ display: "flex", alignItems: "center", gap: 0, marginTop: 8 }}>
                <span style={{
                  fontFamily: "'InterTight', Arial, sans-serif",
                  fontSize: 11, color: "#6A6A6A", letterSpacing: "0.05em",
                  padding: "8px 12px", backgroundColor: "#121212",
                  border: "1px solid #3A3A3A", borderRight: "none",
                  borderRadius: "4px 0 0 4px", whiteSpace: "nowrap",
                }}>
                  DECLARAÇÃO DE
                </span>
                <input
                  style={{ ...inputStyle, borderRadius: "0 4px 4px 0", marginTop: 0, flex: 1 }}
                  placeholder="ASSUNTO"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                />
              </div>
            )}
          </Field>

          {/* Birthday template — full self-contained section */}
          {model === "birthday" && <BirthdaySection />}

          {/* Standard document fields — hidden when birthday is active */}
          {model !== "birthday" && <>

          {/* Recipient */}
          <Field label="Destinatário">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input style={inputStyle} placeholder="Nome completo" value={recipientName}
                onChange={(e) => setRecipient(e.target.value)} />
              <input style={inputStyle} placeholder="CPF / Matrícula" value={recipientId}
                onChange={(e) => setRecipientId(e.target.value)} />
            </div>
          </Field>

          {/* Body text */}
          <Field label="Texto do documento">
            <textarea
              style={{
                ...inputStyle,
                minHeight: 100,
                resize: "vertical",
                lineHeight: 1.7,
              } as React.CSSProperties}
              placeholder={`Digite o texto. Use tokens:\n{recipient_name}  {course_name}  {date}  {signer_name}`}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
            />
            {hasUnresolved && (
              <p style={{ fontSize: 10, color: "#F59E0B", marginTop: 4, fontFamily: "'InterTight', Arial, sans-serif" }}>
                Tokens não resolvidos detectados — preencha os campos correspondentes
              </p>
            )}
          </Field>

          {/* Signer */}
          <Field label="Responsável">
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              <input style={inputStyle} placeholder="Nome *" value={signerName}
                onChange={(e) => setSignerName(e.target.value)} />
              <input style={inputStyle} placeholder="Cargo" value={signerRole}
                onChange={(e) => setSignerRole(e.target.value)} />
            </div>
          </Field>

          {/* Date */}
          <Field label="Data de emissão">
            <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
              {(["auto", "manual"] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setDateMode(m)}
                  style={{
                    fontFamily: "'InterTight', Arial, sans-serif",
                    fontSize: 11, letterSpacing: "0.1em", fontWeight: 600,
                    textTransform: "uppercase", borderRadius: 4,
                    padding: "5px 14px", border: "1px solid",
                    borderColor: dateMode === m ? "#FA3738" : "#3A3A3A",
                    backgroundColor: dateMode === m ? "#FA3738" : "transparent",
                    color: dateMode === m ? "#fff" : "#6A6A6A",
                    cursor: "pointer",
                    transition: "all 120ms cubic-bezier(.2,.7,.1,1)",
                  }}
                >
                  {m === "auto" ? "Hoje" : "Manual"}
                </button>
              ))}
            </div>
            {dateMode === "manual" && (
              <input
                type="date"
                style={inputStyle}
                value={customDate}
                onChange={(e) => setCustomDate(e.target.value)}
              />
            )}
          </Field>

          {/* Signature upload */}
          <Field label="Assinatura">
            <input ref={fileRef} type="file" accept="image/png" className="hidden" onChange={handleSignature} />
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                onClick={() => fileRef.current?.click()}
                style={{
                  fontFamily: "'InterTight', Arial, sans-serif",
                  fontSize: 11,
                  letterSpacing: "0.1em",
                  color: "#9A9A9A",
                  border: "1px dashed #3A3A3A",
                  borderRadius: 4,
                  padding: "10px 20px",
                  backgroundColor: "transparent",
                  cursor: "pointer",
                  display: "flex", alignItems: "center", gap: 8,
                  transition: "all 120ms",
                }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                {signatureUrl ? "Trocar PNG" : "Upload PNG"}
              </button>

              {signatureUrl && (
                <div style={{ position: "relative", display: "inline-flex" }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={signatureUrl} alt="assinatura" style={{ height: 40, objectFit: "contain", filter: "invert(1) brightness(0.6)" }} />
                  <button
                    onClick={() => { setSignature(null); if (fileRef.current) fileRef.current.value = ""; }}
                    style={{
                      position: "absolute", top: -6, right: -6,
                      width: 16, height: 16, borderRadius: 999,
                      backgroundColor: "#3A3A3A", border: "none",
                      cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <svg width="8" height="8" viewBox="0 0 24 24" fill="none" stroke="#ECE8E0" strokeWidth="2.5" strokeLinecap="round">
                      <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                    </svg>
                  </button>
                </div>
              )}
            </div>
          </Field>

          {/* Bottom row: theme + format + generate */}
          <div
            style={{
              display: "flex", alignItems: "center", gap: 10,
              paddingTop: 16, borderTop: "1px solid #2A2A2A",
            }}
          >
            {/* Format selector */}
            <div style={{ display: "flex", gap: 2, flexShrink: 0 }}>
              {(["pdf", "png", "jpg"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFormat(f)}
                  style={{
                    fontFamily: "'InterTight', Arial, sans-serif",
                    fontSize: 10, letterSpacing: "0.12em",
                    fontWeight: 600, textTransform: "uppercase",
                    borderRadius: 4, padding: "6px 10px",
                    border: "1px solid",
                    borderColor: exportFormat === f ? "#FA3738" : "#3A3A3A",
                    backgroundColor: exportFormat === f ? "#FA3738" : "transparent",
                    color: exportFormat === f ? "#ffffff" : "#6A6A6A",
                    cursor: "pointer",
                    transition: "all 120ms cubic-bezier(.2,.7,.1,1)",
                  }}
                >
                  {f.toUpperCase()}
                </button>
              ))}
            </div>

            {/* Generate button */}
            <button
              onClick={handleGenerate}
              disabled={!canGenerate || generating}
              style={{
                fontFamily: "'InterTight', Arial, sans-serif",
                fontSize: 11, letterSpacing: "0.2em",
                fontWeight: 600, textTransform: "uppercase",
                flex: 1, padding: "10px 0",
                borderRadius: 4, border: "none",
                backgroundColor: done
                  ? "#22C55E"
                  : canGenerate && !generating
                  ? "#FA3738"
                  : "#2A2A2A",
                color: done ? "#121212" : canGenerate && !generating ? "#ffffff" : "#6A6A6A",
                cursor: canGenerate && !generating ? "pointer" : "not-allowed",
                display: "flex", alignItems: "center", justifyContent: "center", gap: 8,
                transition: "all 220ms cubic-bezier(.16,1,.3,1)",
              }}
            >
              {generating ? (
                <>
                  <Spinner />
                  Gerando...
                </>
              ) : done ? (
                "✓ Baixado"
              ) : (
                "Criar"
              )}
            </button>
          </div>

          {!canGenerate && (
            <p style={{
              fontFamily: "'InterTight', Arial, sans-serif",
              fontSize: 10, color: "#6A6A6A", textAlign: "center",
              marginTop: -8,
            }}>
              Preencha o texto e o nome do responsável para gerar
            </p>
          )}

          </>}
        </div>
      </div>

      {/* Footer */}
      <p style={{
        fontFamily: "'InterTight', Arial, sans-serif",
        fontSize: 10, letterSpacing: "0.15em",
        color: "#3A3A3A", marginTop: 32, textTransform: "uppercase",
        position: "relative", zIndex: 10,
      }}>
        DocMachine · Osllo Work · Dpto de Criações Audiovisuais
      </p>
    </div>
  );
}

// ---- Helpers ----

const inputStyle: React.CSSProperties = {
  width: "100%",
  backgroundColor: "#121212",
  border: "1px solid #3A3A3A",
  borderRadius: 4,
  padding: "8px 12px",
  fontSize: 12,
  color: "#ECE8E0",
  fontFamily: "'InterTight', Arial, sans-serif",
  outline: "none",
  boxSizing: "border-box",
  marginTop: 8,
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <p style={{
        fontFamily: "'InterTight', Arial, sans-serif",
        fontSize: 9, letterSpacing: "0.2em",
        color: "#6A6A6A", textTransform: "uppercase",
        marginBottom: 6, fontWeight: 500,
      }}>
        {label}
      </p>
      {children}
    </div>
  );
}

function Spinner() {
  return (
    <svg className="animate-spin" width="12" height="12" viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.3"/>
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function OslloLogoRed() {
  return (
    <svg width="180" height={180 * (35 / 242)} viewBox="0 0 242 35" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M28.8648 0.341048C32.0292 0.344875 34.5101 0.376006 36.4913 0.629269C38.7646 0.919883 40.4302 1.50811 41.7451 2.72155C41.9217 2.88449 42.0915 3.05447 42.2543 3.23085C43.4678 4.54574 44.056 6.21121 44.3467 8.48441C44.6362 10.7485 44.6356 13.6651 44.6356 17.509C44.6356 21.3529 44.6362 24.2695 44.3467 26.5336C44.056 28.8068 43.4678 30.4723 42.2543 31.7872C42.0915 31.9635 41.9217 32.1335 41.7451 32.2965C40.4302 33.5099 38.7646 34.0981 36.4913 34.3887C34.2271 34.6782 31.3103 34.6775 27.4662 34.6775H17.1694C13.3254 34.6775 10.4085 34.6782 8.14433 34.3887C5.871 34.0981 4.20544 33.5099 2.89048 32.2965C2.71399 32.1336 2.54402 31.9636 2.38115 31.7872C1.16767 30.4723 0.579387 28.8068 0.288754 26.5336C-0.000708895 24.2695 -3.1422e-07 21.3528 2.18195e-08 17.509C3.57814e-07 13.6652 -0.000706879 10.7485 0.288755 8.48441C0.579388 6.21121 1.16766 4.54574 2.38115 3.23085C2.54402 3.05437 2.71399 2.88441 2.89048 2.72154C4.20545 1.50813 5.871 0.919883 8.14433 0.629267C10.4085 0.339821 13.3254 0.340529 17.1694 0.340529L28.8648 0.341048ZM22.1518 5.6595C15.1951 5.71662 9.10084 9.39331 5.66083 14.9002C4.6641 16.4958 4.66429 18.5226 5.66118 20.1182C9.12843 25.6676 15.2911 29.358 22.3156 29.358C29.3407 29.358 35.5039 25.6669 38.971 20.1166C39.9677 18.521 39.9677 16.4943 38.9708 14.8988C35.5036 9.34938 29.3407 5.65882 22.3163 5.65881L22.1518 5.6595Z" fill="#FA3738"/>
      <path d="M96.4404 8.34825L63.2654 8.34824C61.7603 8.34827 60.5402 9.56837 60.5403 11.0734C60.5403 12.5784 61.7604 13.7984 63.2654 13.7984L86.7073 13.7984C88.0505 13.7984 88.7568 13.7976 89.3544 13.8774C93.3716 14.4138 96.5319 17.5739 97.0683 21.5909C97.1481 22.1885 97.1474 22.8949 97.1474 24.238C97.1474 25.5812 97.1481 26.2875 97.0683 26.8852C96.5318 30.9021 93.3716 34.062 89.3544 34.5984C88.7568 34.6782 88.0505 34.6775 86.7073 34.6775L52.5319 34.6775V26.6698L86.7173 26.6698C88.0548 26.6698 89.1391 25.5856 89.1392 24.2482C89.1393 22.9107 88.0549 21.8263 86.7173 21.8263L63.2756 21.8263C61.6527 21.8263 60.7991 21.8275 60.0796 21.7112C56.2599 21.0933 53.2653 18.0988 52.6474 14.2794C52.531 13.5599 52.5321 12.7064 52.5321 11.0836C52.5321 9.46075 52.5309 8.60728 52.6472 7.88778C53.2651 4.06823 56.2598 1.07366 60.0796 0.455821C60.7991 0.339442 61.6526 0.340533 63.2756 0.340533L96.4404 0.340536V8.34825Z" fill="#FA3738"/>
      <path d="M113.168 23.6019C113.168 24.4183 113.169 24.995 113.228 25.4318C113.285 25.8584 113.392 26.0984 113.565 26.2723C113.739 26.4462 113.979 26.5529 114.406 26.6102C114.843 26.669 115.42 26.6698 116.236 26.6698L143.706 26.6698V34.6775L111.613 34.6775C110.185 34.6775 109.079 34.6783 108.219 34.5627C107.35 34.4458 106.68 34.204 106.157 33.6808C105.633 33.1576 105.392 32.4879 105.275 31.6184C105.159 30.7589 105.16 29.6527 105.16 28.2251V0.340537L113.168 0.340537V23.6019Z" fill="#FA3738"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M225.752 0.341065C228.917 0.344894 231.398 0.37602 233.379 0.629287C235.652 0.919903 237.318 1.50815 238.633 2.72156C238.809 2.88443 238.979 3.05439 239.142 3.23087C240.355 4.54576 240.944 6.21123 241.234 8.48443C241.524 10.7485 241.523 13.6652 241.523 17.509C241.523 21.3529 241.524 24.2695 241.234 26.5336C240.944 28.8068 240.355 30.4723 239.142 31.7872C238.979 31.9637 238.809 32.1336 238.633 32.2965C237.318 33.5099 235.652 34.0981 233.379 34.3888C231.115 34.6782 228.198 34.6775 224.354 34.6775L214.057 34.6775C210.213 34.6775 207.296 34.6782 205.032 34.3888C202.758 34.0981 201.093 33.5099 199.778 32.2965C199.601 32.1335 199.432 31.9636 199.269 31.7872C198.055 30.4723 197.467 28.8068 197.176 26.5336C196.887 24.2695 196.887 21.3529 196.887 17.509C196.887 13.6651 196.887 10.7485 197.176 8.48443C197.467 6.21122 198.055 4.54576 199.269 3.23087C199.432 3.05448 199.601 2.88451 199.778 2.72156C201.093 1.50813 202.758 0.919897 205.032 0.629284C207.296 0.339842 210.213 0.340546 214.057 0.340546L225.752 0.341065ZM219.039 5.65952C212.083 5.71666 205.989 9.39329 202.549 14.9C201.552 16.4956 201.552 18.5225 202.549 20.118C206.016 25.6675 212.179 29.358 219.203 29.358L219.368 29.3573C226.324 29.3002 232.418 25.6236 235.858 20.1168L235.904 20.0417C236.855 18.458 236.84 16.4696 235.858 14.899C232.391 9.34948 226.228 5.65883 219.204 5.65883L219.039 5.65952Z" fill="#FA3738"/>
      <path d="M150.781 27.8846C150.781 29.3121 150.781 30.4184 150.896 31.2778C151.013 32.1474 151.255 32.8171 151.778 33.3403C152.301 33.8635 152.971 34.1053 153.841 34.2222C154.7 34.3377 155.807 34.3369 157.234 34.3369L189.328 34.337V26.3292L161.858 26.3292C161.041 26.3292 160.464 26.3284 160.028 26.2697C159.601 26.2123 159.361 26.1057 159.187 25.9318C159.013 25.7579 158.907 25.5179 158.849 25.0913C158.79 24.6545 158.79 24.0777 158.79 23.2613V7.00094e-07L150.781 0V27.8846Z" fill="#FA3738"/>
    </svg>
  );
}

function OslloWordmark() {
  return (
    <svg width="56" height={56 * (35/242)} viewBox="0 0 242 35" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path fillRule="evenodd" clipRule="evenodd" d="M28.8648 0.341048C32.0292 0.344875 34.5101 0.376006 36.4913 0.629269C38.7646 0.919883 40.4302 1.50811 41.7451 2.72155C41.9217 2.88449 42.0915 3.05447 42.2543 3.23085C43.4678 4.54574 44.056 6.21121 44.3467 8.48441C44.6362 10.7485 44.6356 13.6651 44.6356 17.509C44.6356 21.3529 44.6362 24.2695 44.3467 26.5336C44.056 28.8068 43.4678 30.4723 42.2543 31.7872C42.0915 31.9635 41.9217 32.1335 41.7451 32.2965C40.4302 33.5099 38.7646 34.0981 36.4913 34.3887C34.2271 34.6782 31.3103 34.6775 27.4662 34.6775H17.1694C13.3254 34.6775 10.4085 34.6782 8.14433 34.3887C5.871 34.0981 4.20544 33.5099 2.89048 32.2965C2.71399 32.1336 2.54402 31.9636 2.38115 31.7872C1.16767 30.4723 0.579387 28.8068 0.288754 26.5336C-0.000708895 24.2695 -3.1422e-07 21.3528 2.18195e-08 17.509C3.57814e-07 13.6652 -0.000706879 10.7485 0.288755 8.48441C0.579388 6.21121 1.16766 4.54574 2.38115 3.23085C2.54402 3.05437 2.71399 2.88441 2.89048 2.72154C4.20545 1.50813 5.871 0.919883 8.14433 0.629267C10.4085 0.339821 13.3254 0.340529 17.1694 0.340529L28.8648 0.341048ZM22.1518 5.6595C15.1951 5.71662 9.10084 9.39331 5.66083 14.9002C4.6641 16.4958 4.66429 18.5226 5.66118 20.1182C9.12843 25.6676 15.2911 29.358 22.3156 29.358C29.3407 29.358 35.5039 25.6669 38.971 20.1166C39.9677 18.521 39.9677 16.4943 38.9708 14.8988C35.5036 9.34938 29.3407 5.65882 22.3163 5.65881L22.1518 5.6595Z" fill="#ECE8E0"/>
      <path d="M96.4404 8.34825L63.2654 8.34824C61.7603 8.34827 60.5402 9.56837 60.5403 11.0734C60.5403 12.5784 61.7604 13.7984 63.2654 13.7984L86.7073 13.7984C88.0505 13.7984 88.7568 13.7976 89.3544 13.8774C93.3716 14.4138 96.5319 17.5739 97.0683 21.5909C97.1481 22.1885 97.1474 22.8949 97.1474 24.238C97.1474 25.5812 97.1481 26.2875 97.0683 26.8852C96.5318 30.9021 93.3716 34.062 89.3544 34.5984C88.7568 34.6782 88.0505 34.6775 86.7073 34.6775L52.5319 34.6775V26.6698L86.7173 26.6698C88.0548 26.6698 89.1391 25.5856 89.1392 24.2482C89.1393 22.9107 88.0549 21.8263 86.7173 21.8263L63.2756 21.8263C61.6527 21.8263 60.7991 21.8275 60.0796 21.7112C56.2599 21.0933 53.2653 18.0988 52.6474 14.2794C52.531 13.5599 52.5321 12.7064 52.5321 11.0836C52.5321 9.46075 52.5309 8.60728 52.6472 7.88778C53.2651 4.06823 56.2598 1.07366 60.0796 0.455821C60.7991 0.339442 61.6526 0.340533 63.2756 0.340533L96.4404 0.340536V8.34825Z" fill="#ECE8E0"/>
      <path d="M113.168 23.6019C113.168 24.4183 113.169 24.995 113.228 25.4318C113.285 25.8584 113.392 26.0984 113.565 26.2723C113.739 26.4462 113.979 26.5529 114.406 26.6102C114.843 26.669 115.42 26.6698 116.236 26.6698L143.706 26.6698V34.6775L111.613 34.6775C110.185 34.6775 109.079 34.6783 108.219 34.5627C107.35 34.4458 106.68 34.204 106.157 33.6808C105.633 33.1576 105.392 32.4879 105.275 31.6184C105.159 30.7589 105.16 29.6527 105.16 28.2251V0.340537L113.168 0.340537V23.6019Z" fill="#ECE8E0"/>
      <path fillRule="evenodd" clipRule="evenodd" d="M225.752 0.341065C228.917 0.344894 231.398 0.37602 233.379 0.629287C235.652 0.919903 237.318 1.50815 238.633 2.72156C238.809 2.88443 238.979 3.05439 239.142 3.23087C240.355 4.54576 240.944 6.21123 241.234 8.48443C241.524 10.7485 241.523 13.6652 241.523 17.509C241.523 21.3529 241.524 24.2695 241.234 26.5336C240.944 28.8068 240.355 30.4723 239.142 31.7872C238.979 31.9637 238.809 32.1336 238.633 32.2965C237.318 33.5099 235.652 34.0981 233.379 34.3888C231.115 34.6782 228.198 34.6775 224.354 34.6775L214.057 34.6775C210.213 34.6775 207.296 34.6782 205.032 34.3888C202.758 34.0981 201.093 33.5099 199.778 32.2965C199.601 32.1335 199.432 31.9636 199.269 31.7872C198.055 30.4723 197.467 28.8068 197.176 26.5336C196.887 24.2695 196.887 21.3529 196.887 17.509C196.887 13.6651 196.887 10.7485 197.176 8.48443C197.467 6.21122 198.055 4.54576 199.269 3.23087C199.432 3.05448 199.601 2.88451 199.778 2.72156C201.093 1.50813 202.758 0.919897 205.032 0.629284C207.296 0.339842 210.213 0.340546 214.057 0.340546L225.752 0.341065ZM219.039 5.65952C212.083 5.71666 205.989 9.39329 202.549 14.9C201.552 16.4956 201.552 18.5225 202.549 20.118C206.016 25.6675 212.179 29.358 219.203 29.358L219.368 29.3573C226.324 29.3002 232.418 25.6236 235.858 20.1168L235.904 20.0417C236.855 18.458 236.84 16.4696 235.858 14.899C232.391 9.34948 226.228 5.65883 219.204 5.65883L219.039 5.65952Z" fill="#ECE8E0"/>
      <path d="M150.781 27.8846C150.781 29.3121 150.781 30.4184 150.896 31.2778C151.013 32.1474 151.255 32.8171 151.778 33.3403C152.301 33.8635 152.971 34.1053 153.841 34.2222C154.7 34.3377 155.807 34.3369 157.234 34.3369L189.328 34.337V26.3292L161.858 26.3292C161.041 26.3292 160.464 26.3284 160.028 26.2697C159.601 26.2123 159.361 26.1057 159.187 25.9318C159.013 25.7579 158.907 25.5179 158.849 25.0913C158.79 24.6545 158.79 24.0777 158.79 23.2613V7.00094e-07L150.781 0V27.8846Z" fill="#ECE8E0"/>
    </svg>
  );
}
