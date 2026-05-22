"use client";

import type { RefObject } from "react";
import type { DocData } from "@/lib/types";
import { resolveTokens, resolveDate, getCharLimit } from "@/lib/utils";

interface Props {
  doc: DocData;
  previewRef: RefObject<HTMLDivElement | null>;
  theme?: "light" | "dark";
  scale?: number;
}

// Inlined so html2canvas captures it correctly
function OslloLogo({ size = 80, color = "#121212" }: { size?: number; color?: string }) {
  return (
    <svg
      width={size}
      height={size * (35 / 242)}
      viewBox="0 0 242 35"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M28.8648 0.341048C32.0292 0.344875 34.5101 0.376006 36.4913 0.629269C38.7646 0.919883 40.4302 1.50811 41.7451 2.72155C41.9217 2.88449 42.0915 3.05447 42.2543 3.23085C43.4678 4.54574 44.056 6.21121 44.3467 8.48441C44.6362 10.7485 44.6356 13.6651 44.6356 17.509C44.6356 21.3529 44.6362 24.2695 44.3467 26.5336C44.056 28.8068 43.4678 30.4723 42.2543 31.7872C42.0915 31.9635 41.9217 32.1335 41.7451 32.2965C40.4302 33.5099 38.7646 34.0981 36.4913 34.3887C34.2271 34.6782 31.3103 34.6775 27.4662 34.6775H17.1694C13.3254 34.6775 10.4085 34.6782 8.14433 34.3887C5.871 34.0981 4.20544 33.5099 2.89048 32.2965C2.71399 32.1336 2.54402 31.9636 2.38115 31.7872C1.16767 30.4723 0.579387 28.8068 0.288754 26.5336C-0.000708895 24.2695 -3.1422e-07 21.3528 2.18195e-08 17.509C3.57814e-07 13.6652 -0.000706879 10.7485 0.288755 8.48441C0.579388 6.21121 1.16766 4.54574 2.38115 3.23085C2.54402 3.05437 2.71399 2.88441 2.89048 2.72154C4.20545 1.50813 5.871 0.919883 8.14433 0.629267C10.4085 0.339821 13.3254 0.340529 17.1694 0.340529L28.8648 0.341048ZM22.1518 5.6595C15.1951 5.71662 9.10084 9.39331 5.66083 14.9002C4.6641 16.4958 4.66429 18.5226 5.66118 20.1182C9.12843 25.6676 15.2911 29.358 22.3156 29.358C29.3407 29.358 35.5039 25.6669 38.971 20.1166C39.9677 18.521 39.9677 16.4943 38.9708 14.8988C35.5036 9.34938 29.3407 5.65882 22.3163 5.65881L22.1518 5.6595Z"
        fill={color}
      />
      <path
        d="M96.4404 8.34825L63.2654 8.34824C61.7603 8.34827 60.5402 9.56837 60.5403 11.0734C60.5403 12.5784 61.7604 13.7984 63.2654 13.7984L86.7073 13.7984C88.0505 13.7984 88.7568 13.7976 89.3544 13.8774C93.3716 14.4138 96.5319 17.5739 97.0683 21.5909C97.1481 22.1885 97.1474 22.8949 97.1474 24.238C97.1474 25.5812 97.1481 26.2875 97.0683 26.8852C96.5318 30.9021 93.3716 34.062 89.3544 34.5984C88.7568 34.6782 88.0505 34.6775 86.7073 34.6775L52.5319 34.6775V26.6698L86.7173 26.6698C88.0548 26.6698 89.1391 25.5856 89.1392 24.2482C89.1393 22.9107 88.0549 21.8263 86.7173 21.8263L63.2756 21.8263C61.6527 21.8263 60.7991 21.8275 60.0796 21.7112C56.2599 21.0933 53.2653 18.0988 52.6474 14.2794C52.531 13.5599 52.5321 12.7064 52.5321 11.0836C52.5321 9.46075 52.5309 8.60728 52.6472 7.88778C53.2651 4.06823 56.2598 1.07366 60.0796 0.455821C60.7991 0.339442 61.6526 0.340533 63.2756 0.340533L96.4404 0.340536V8.34825Z"
        fill={color}
      />
      <path
        d="M113.168 23.6019C113.168 24.4183 113.169 24.995 113.228 25.4318C113.285 25.8584 113.392 26.0984 113.565 26.2723C113.739 26.4462 113.979 26.5529 114.406 26.6102C114.843 26.669 115.42 26.6698 116.236 26.6698L143.706 26.6698V34.6775L111.613 34.6775C110.185 34.6775 109.079 34.6783 108.219 34.5627C107.35 34.4458 106.68 34.204 106.157 33.6808C105.633 33.1576 105.392 32.4879 105.275 31.6184C105.159 30.7589 105.16 29.6527 105.16 28.2251V0.340537L113.168 0.340537V23.6019Z"
        fill={color}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M225.752 0.341065C228.917 0.344894 231.398 0.37602 233.379 0.629287C235.652 0.919903 237.318 1.50815 238.633 2.72156C238.809 2.88443 238.979 3.05439 239.142 3.23087C240.355 4.54576 240.944 6.21123 241.234 8.48443C241.524 10.7485 241.523 13.6652 241.523 17.509C241.523 21.3529 241.524 24.2695 241.234 26.5336C240.944 28.8068 240.355 30.4723 239.142 31.7872C238.979 31.9637 238.809 32.1336 238.633 32.2965C237.318 33.5099 235.652 34.0981 233.379 34.3888C231.115 34.6782 228.198 34.6775 224.354 34.6775L214.057 34.6775C210.213 34.6775 207.296 34.6782 205.032 34.3888C202.758 34.0981 201.093 33.5099 199.778 32.2965C199.601 32.1335 199.432 31.9636 199.269 31.7872C198.055 30.4723 197.467 28.8068 197.176 26.5336C196.887 24.2695 196.887 21.3529 196.887 17.509C196.887 13.6651 196.887 10.7485 197.176 8.48443C197.467 6.21122 198.055 4.54576 199.269 3.23087C199.432 3.05448 199.601 2.88451 199.778 2.72156C201.093 1.50813 202.758 0.919897 205.032 0.629284C207.296 0.339842 210.213 0.340546 214.057 0.340546L225.752 0.341065ZM219.039 5.65952C212.083 5.71666 205.989 9.39329 202.549 14.9C201.552 16.4956 201.552 18.5225 202.549 20.118C206.016 25.6675 212.179 29.358 219.203 29.358L219.368 29.3573C226.324 29.3002 232.418 25.6236 235.858 20.1168L235.904 20.0417C236.855 18.458 236.84 16.4696 235.858 14.899C232.391 9.34948 226.228 5.65883 219.204 5.65883L219.039 5.65952Z"
        fill={color}
      />
      <path
        d="M150.781 27.8846C150.781 29.3121 150.781 30.4184 150.896 31.2778C151.013 32.1474 151.255 32.8171 151.778 33.3403C152.301 33.8635 152.971 34.1053 153.841 34.2222C154.7 34.3377 155.807 34.3369 157.234 34.3369L189.328 34.337V26.3292L161.858 26.3292C161.041 26.3292 160.464 26.3284 160.028 26.2697C159.601 26.2123 159.361 26.1057 159.187 25.9318C159.013 25.7579 158.907 25.5179 158.849 25.0913C158.79 24.6545 158.79 24.0777 158.79 23.2613V7.00094e-07L150.781 0V27.8846Z"
        fill={color}
      />
    </svg>
  );
}

export default function DocumentPreview({ doc, previewRef, theme = "light", scale = 1 }: Props) {
  const isLandscape = doc.orientation === "landscape";
  const resolvedBody = resolveTokens(doc.bodyText, doc);
  const dateStr = resolveDate(doc);
  const isOverflow = resolvedBody.length > getCharLimit(doc);
  const isDark = theme === "dark";

  // Screen-scaled A4 proportions
  const W = (isLandscape ? 700 : 495) * scale;
  const H = (isLandscape ? 495 : 700) * scale;

  const titleText =
    doc.docType === "certificate"
      ? "CERTIFICADO"
      : `DECLARAÇÃO DE\n${doc.subject ? doc.subject.toUpperCase() : "(ASSUNTO)"}`;

  const FONT_BODY = "'InterTight', 'Inter', Arial, sans-serif";
  const FONT_DISPLAY = "'VeryVogue', Georgia, serif";

  // Theme tokens
  const BG       = isDark ? "#121212" : "#ffffff";
  const TEXT      = isDark ? "#ECE8E0" : "#000000";
  const TEXT_SUB  = isDark ? "#9A9A9A" : "#555555";
  const TEXT_BODY = isDark ? "#D8D4CC" : "#111111";
  const LINE_COL  = isDark ? "#ECE8E0" : "#000000";
  const LOGO_COL  = isDark ? "#ECE8E0" : "#121212";

  return (
    <div className="relative flex flex-col items-center gap-3">
      {isOverflow && (
        <div className="absolute -top-10 left-0 right-0 flex justify-center pointer-events-none">
          <span className="bg-amber-500/90 text-black text-xs font-medium px-3 py-1 rounded-full">
            ⚠ Texto excede o limite do layout
          </span>
        </div>
      )}

      {/* Document canvas */}
      <div
        ref={previewRef}
        id="doc-preview"
        style={{
          boxShadow: "0 25px 50px -12px rgba(0,0,0,0.70)",
          width: W,
          height: H,
          backgroundColor: BG,
          color: TEXT,
          position: "relative",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          padding: isLandscape ? `${40*scale}px ${68*scale}px ${36*scale}px` : `${52*scale}px ${56*scale}px ${44*scale}px`,
          boxSizing: "border-box",
          fontFamily: FONT_BODY,
        }}
      >
        {/* Header label */}
        <div
          style={{
            fontSize: (isLandscape ? 7.5 : 7) * scale,
            letterSpacing: "0.22em",
            color: TEXT_SUB,
            fontFamily: FONT_DISPLAY,
            fontWeight: 400,
            textTransform: "uppercase",
            marginBottom: (isLandscape ? 20 : 28) * scale,
            textAlign: "center",
          }}
        >
          {"{{ DPTO DE CRIAÇÕES AUDIOVISUAIS }}"}
        </div>

        {/* Title — Very Vogue */}
        <div
          style={{
            fontSize: (isLandscape
              ? doc.docType === "certificate" ? 60 : 38
              : doc.docType === "certificate" ? 38 : 28) * scale,
            fontFamily: FONT_DISPLAY,
            fontWeight: 400,
            letterSpacing: "-0.01em",
            textAlign: "center",
            lineHeight: 1.15,
            marginBottom: (isLandscape ? 28 : 22) * scale,
            color: TEXT,
            whiteSpace: "pre-line",
          }}
        >
          {titleText}
        </div>

        {/* Body text — Inter Tight */}
        <div
          style={{
            fontSize: (isLandscape ? 11.5 : 11) * scale,
            fontFamily: FONT_BODY,
            lineHeight: 1.9,
            textAlign: "center",
            color: TEXT_BODY,
            maxWidth: isLandscape ? "80%" : "82%",
            whiteSpace: "pre-wrap",
            flex: 1,
          }}
        >
          {resolvedBody || (
            <span style={{ color: isDark ? "#555" : "#bbb", fontStyle: "italic" }}>
              O texto do documento aparecerá aqui...
            </span>
          )}
        </div>

        {/* Date — Inter Tight bold */}
        {doc.dateMode !== "hidden" && (
          <div
            style={{
              fontSize: (isLandscape ? 11 : 10.5) * scale,
              fontFamily: FONT_BODY,
              fontWeight: 700,
              textAlign: "center",
              marginBottom: (isLandscape ? 20 : 16) * scale,
              color: TEXT,
            }}
          >
            {dateStr || (
              <span style={{ color: isDark ? "#555" : "#aaa", fontStyle: "italic" }}>
                Rio de Janeiro, [DIA] de [MÊS] de [ANO]
              </span>
            )}
          </div>
        )}

        {/* Signature block */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 5 * scale,
            marginBottom: (isLandscape ? 22 : 18) * scale,
            width: "60%",
          }}
        >
          {doc.signatureUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={doc.signatureUrl}
              alt="assinatura"
              style={{
                height: (isLandscape ? 38 : 32) * (doc.signatureScale / 100) * scale,
                maxWidth: "75%",
                objectFit: "contain",
                marginBottom: 3 * scale,
                filter: isDark ? "invert(1)" : "none",
              }}
            />
          ) : (
            <div style={{ height: (isLandscape ? 30 : 24) * scale }} />
          )}

          {/* Line */}
          <div
            style={{
              width: (isLandscape ? 200 : 160) * scale,
              height: 0.8,
              backgroundColor: LINE_COL,
            }}
          />

          {/* Signer */}
          <div
            style={{
              fontSize: (isLandscape ? 9 : 8.5) * scale,
              fontFamily: FONT_BODY,
              textAlign: "center",
              color: TEXT_BODY,
              letterSpacing: "0.04em",
              marginTop: 3 * scale,
            }}
          >
            {doc.signerName || doc.signerRole ? (
              `${doc.signerName || "[RESPONSÁVEL]"} | ${doc.signerRole || "[CARGO]"}`
            ) : (
              <span style={{ color: isDark ? "#555" : "#bbb" }}>[RESPONSÁVEL] | [CARGO]</span>
            )}
          </div>
        </div>

        {/* Logo — inline SVG with theme color */}
        <OslloLogo size={(isLandscape ? 88 : 72) * scale} color={LOGO_COL} />
      </div>

      {/* Dimension badge */}
      <div className="text-[10px] text-white/20 tracking-widest uppercase">
        A4 — {isLandscape ? "297 × 210 mm" : "210 × 297 mm"}
      </div>
    </div>
  );
}
