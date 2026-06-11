"use client";

import { useState, useRef, useEffect, useCallback } from "react";

// ─── Constants ────────────────────────────────────────────────────────────────

const W = 1080;
const H = 1350;
const MX = 85;

const DEFAULT_TEXT =
  `Que Deus abençoe sua vida hoje e sempre, trazendo muita luz, saúde, amor e realizações. Que este novo ciclo seja tão especial e inspirador quanto você é!

É uma alegria enorme ter você no nosso time! Sua dedicação, proatividade e o carinho com que se entrega fazem toda a diferença no nosso dia a dia. Que possamos celebrar muitos e muitos ciclos ao seu lado, sempre torcendo pelas suas conquistas e caminhando juntos.

Conte sempre com a gente!`;

const BIRTHDAY_FONTS: [string, string][] = [
  ["WhyteInktrap-Black",      "/fonts/WhyteInktrap-Black.ttf"],
  ["WhyteInktrap-Bold",       "/fonts/WhyteInktrap-Bold.ttf"],
  ["WhyteInktrap-BoldItalic", "/fonts/WhyteInktrap-BoldItalic.ttf"],
  ["SpaceGrotesk-Regular",    "/fonts/SpaceGrotesk-Regular.ttf"],
];

// ─── Image cache (module-level, persists across renders) ──────────────────────

const imgCache = new Map<string, Promise<HTMLImageElement>>();

function loadImg(src: string): Promise<HTMLImageElement> {
  if (!imgCache.has(src)) {
    imgCache.set(src, new Promise((resolve, reject) => {
      const img = new Image();
      img.onload  = () => resolve(img);
      img.onerror = reject;
      img.src = src;
    }));
  }
  return imgCache.get(src)!;
}

// ─── Font loader ──────────────────────────────────────────────────────────────

async function loadBirthdayFonts(): Promise<void> {
  await Promise.all(
    BIRTHDAY_FONTS.map(async ([name, url]) => {
      if (document.fonts.check(`12px "${name}"`)) return;
      const f = new FontFace(name, `url(${url})`);
      document.fonts.add(await f.load());
    })
  );
}

// ─── Text helpers ──────────────────────────────────────────────────────────────

function getNameFontSize(len: number): number {
  if (len <= 18) return 60;
  if (len <= 26) return 52;
  if (len <= 34) return 46;
  return 40;
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  startY: number,
  maxWidth: number,
  lineHeight: number,
  paragraphSpacing: number,
  draw = true
): number {
  let y = startY;
  for (const para of text.split("\n")) {
    if (para.trim() === "") { y += paragraphSpacing; continue; }
    let line = "";
    for (const word of para.split(" ").filter(Boolean)) {
      const test = line ? line + " " + word : word;
      if (ctx.measureText(test).width > maxWidth && line) {
        if (draw) ctx.fillText(line, x, y);
        line = word;
        y += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) { if (draw) ctx.fillText(line, x, y); y += lineHeight; }
  }
  return y - startY;
}

interface FitResult { fontSize: number; lineHeight: number; fits: boolean; }

function fitTextToArea(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxHeight: number,
  paragraphSpacing: number
): FitResult {
  for (const size of [36, 34, 32]) {
    const lh = 48 * (size / 36);
    ctx.font = `400 ${size}px "SpaceGrotesk-Regular"`;
    if (wrapText(ctx, text, 0, 0, maxWidth, lh, paragraphSpacing, false) <= maxHeight)
      return { fontSize: size, lineHeight: lh, fits: true };
  }
  return { fontSize: 32, lineHeight: 48 * (32 / 36), fits: false };
}

// ─── Main canvas render ───────────────────────────────────────────────────────

async function renderBirthdayCanvas(
  canvas: HTMLCanvasElement,
  name: string,
  bodyText: string,
  imageUrl: string | null
): Promise<string | null> {
  const ctx = canvas.getContext("2d");
  if (!ctx) return "Canvas não disponível.";

  canvas.width  = W;
  canvas.height = H;

  // ── 1. Background ──────────────────────────────────────────────────────────
  ctx.fillStyle = "#0B0D0C";
  ctx.fillRect(0, 0, W, H);

  try {
    const bgImg = await loadImg("/assets/birthday-bg.png");
    // Tile the background to preserve pattern aspect ratio
    const pat = ctx.createPattern(bgImg, "repeat");
    if (pat) { ctx.fillStyle = pat; ctx.fillRect(0, 0, W, H); }
    else ctx.drawImage(bgImg, 0, 0, W, H);
  } catch {
    // Keep solid dark fallback
  }

  // ── 2. Headline ────────────────────────────────────────────────────────────
  const displayName = name.trim() || "___";
  const nfs         = getNameFontSize(displayName.length);
  const nameDisplay = `${displayName}!`;

  ctx.textBaseline = "alphabetic";

  ctx.font = `900 60px "WhyteInktrap-Black"`;
  const greetingStr = "Feliz Aniversário, ";
  const greetingW   = ctx.measureText(greetingStr).width;

  ctx.font = `italic 700 ${nfs}px "WhyteInktrap-BoldItalic"`;
  const nameW = ctx.measureText(nameDisplay).width;

  const maxLineW     = W - MX * 2;
  const headlineY    = 125;
  let   headlineEndY: number;

  if (greetingW + nameW <= maxLineW) {
    ctx.fillStyle = "#F7C845";
    ctx.font      = `900 60px "WhyteInktrap-Black"`;
    ctx.fillText(greetingStr, MX, headlineY);

    ctx.fillStyle = "#FFFFFF";
    ctx.font      = `italic 700 ${nfs}px "WhyteInktrap-BoldItalic"`;
    ctx.fillText(nameDisplay, MX + greetingW, headlineY);
    headlineEndY = headlineY + 72;
  } else {
    ctx.fillStyle = "#F7C845";
    ctx.font      = `900 60px "WhyteInktrap-Black"`;
    ctx.fillText("Feliz Aniversário,", MX, headlineY);

    let finalNfs = nfs;
    ctx.font = `italic 700 ${finalNfs}px "WhyteInktrap-BoldItalic"`;
    while (ctx.measureText(nameDisplay).width > maxLineW && finalNfs > 32) {
      finalNfs -= 4;
      ctx.font = `italic 700 ${finalNfs}px "WhyteInktrap-BoldItalic"`;
    }
    ctx.fillStyle = "#FFFFFF";
    ctx.fillText(nameDisplay, MX, headlineY + 78);
    headlineEndY = headlineY + 78 + 72;
  }

  // ── 3. Body text ───────────────────────────────────────────────────────────
  const textStartY    = Math.max(235, headlineEndY + 30);
  const sigY          = 900;
  const paragraphGap  = 36;
  const fit = fitTextToArea(ctx, bodyText, 820, sigY - textStartY - 45, paragraphGap);

  ctx.fillStyle    = "#E6E6E6";
  ctx.font         = `400 ${fit.fontSize}px "SpaceGrotesk-Regular"`;
  ctx.textBaseline = "alphabetic";
  wrapText(ctx, bodyText, MX, textStartY, 820, fit.lineHeight, paragraphGap, true);

  // ── 4. Signature ───────────────────────────────────────────────────────────
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle    = "#FFFFFF";
  ctx.font         = `700 34px "WhyteInktrap-Bold"`;
  ctx.fillText("Com carinho,", MX, sigY);

  ctx.fillStyle = "#F7C845";
  ctx.font      = `900 36px "WhyteInktrap-Black"`;
  ctx.fillText("Grupo BERLINN", MX, sigY + 54);

  // ── 5. Birthday icons SVG ─────────────────────────────────────────────────
  //
  // The SVG (viewBox 0 0 389 390) has 3 icon groups:
  //   Cake:         upper-left  (x:0–162,  y:0–182)
  //   Clapperboard: upper-right (x:217–389, y:0–180)
  //   Film camera:  lower-ctr   (x:120–340, y:189–390)
  //
  // We draw the entire SVG at once, scaled to fill the bottom-right area.
  // Size reduced to ~380px wide; bottom anchored at 1350-95=1255 for breathing room.
  // The SVG group (cake top-left, clapperboard top-right, camera bottom-center)
  // is drawn in one pass — natural layout positions all three icons correctly.
  try {
    const iconsImg = await loadImg("/assets/birthday-icons.svg");
    const icW = 385;
    const icH = Math.round(icW * (390 / 389));  // ≈ 386
    // Anchor: right margin ~95px, bottom margin ~95px
    const icX = W - 95 - icW;                   // 600
    const icY = H - 95 - icH;                   // 869
    ctx.drawImage(iconsImg, icX, icY, icW, icH);
  } catch { /* icons unavailable */ }

  // ── 6. BERLINN logo frame + photo/checker inside inner rect ─────────────
  //
  // The BERLINN logo SVG (276×273) inner rect (x=99,y=1,w=175,h=175) has
  // fill="none" — so we paint the inner content first (checker or photo),
  // then draw the logo frame on top without covering that content.
  const photoX = MX;   // 85
  const photoY = 1020;
  const photoW = 260;
  const photoH = 260;

  try {
    const logoImg   = await loadImg("/assets/berlinn-logo.svg");
    const logoScale = Math.min(photoW / 276, photoH / 273);
    const lw = Math.round(276 * logoScale);
    const lh = Math.round(273 * logoScale);
    const lx = photoX + (photoW - lw) / 2;
    const ly = photoY + (photoH - lh) / 2;

    // Inner rect in canvas coords (SVG: x=99, y=1, w=175, h=175)
    const scX = lw / 276;
    const scY = lh / 273;
    const ix = Math.round(lx + 99 * scX);
    const iy = Math.round(ly +  1 * scY);
    const iw = Math.round(175 * scX);
    const ih = Math.round(175 * scY);

    if (imageUrl) {
      // 1. Draw photo clipped to inner rect
      await new Promise<void>((resolve) => {
        const img = new Image();
        img.crossOrigin = "anonymous";
        img.onload = () => {
          ctx.save();
          ctx.beginPath();
          ctx.rect(ix, iy, iw, ih);
          ctx.clip();
          const scale = Math.max(iw / img.naturalWidth, ih / img.naturalHeight);
          const sw = img.naturalWidth  * scale;
          const sh = img.naturalHeight * scale;
          ctx.drawImage(img, ix + (iw - sw) / 2, iy + (ih - sh) / 2, sw, sh);
          ctx.restore();
          resolve();
        };
        img.onerror = () => resolve();
        img.src = imageUrl;
      });
    } else {
      // 1. Draw checker pattern in inner rect (placeholder)
      const tile = 13;
      for (let r = 0; r * tile < ih; r++) {
        for (let c = 0; c * tile < iw; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? "#9a9a9a" : "#c0c0c0";
          ctx.fillRect(
            ix + c * tile, iy + r * tile,
            Math.min(tile, ix + iw - (ix + c * tile)),
            Math.min(tile, iy + ih - (iy + r * tile))
          );
        }
      }
    }

    // 2. Logo frame on top (inner rect is fill="none" so content shows through)
    ctx.drawImage(logoImg, lx, ly, lw, lh);
  } catch {
    drawFallbackPlaceholder(ctx, photoX, photoY, photoW, photoH);
  }

  return fit.fits ? null : "Texto muito longo para este layout.";
}

// ─── Minimal fallback placeholder ────────────────────────────────────────────

function drawFallbackPlaceholder(
  ctx: CanvasRenderingContext2D,
  x: number, y: number, w: number, h: number
) {
  const tile = 20;
  for (let r = 0; r * tile < h; r++) {
    for (let c = 0; c * tile < w; c++) {
      ctx.fillStyle = (r + c) % 2 === 0 ? "#181818" : "#212121";
      ctx.fillRect(x + c * tile, y + r * tile,
        Math.min(tile, x + w - (x + c * tile)),
        Math.min(tile, y + h - (y + r * tile)));
    }
  }
  ctx.strokeStyle = "rgba(255,255,255,0.5)";
  ctx.lineWidth   = 2;
  ctx.strokeRect(x, y, w, h);
}

// ─── Filename helper ──────────────────────────────────────────────────────────

function normalizeName(name: string): string {
  return (
    name
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .toLowerCase() || "aniversariante"
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const inputStyle: React.CSSProperties = {
  width: "100%",
  backgroundColor: "#0F0F0F",
  border: "1px solid #3A3A3A",
  borderRadius: 4,
  padding: "8px 12px",
  fontSize: 12,
  color: "#EEEEEE",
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
        fontSize: 9, letterSpacing: "0.22em",
        color: "#777777", textTransform: "uppercase",
        marginBottom: 4, fontWeight: 500,
      }}>
        {label}
      </p>
      {children}
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function BirthdaySection() {
  const [name, setName]           = useState("");
  const [bodyText, setBodyText]   = useState(DEFAULT_TEXT);
  const [imageUrl, setImageUrl]   = useState<string | null>(null);
  const [warning, setWarning]     = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);
  const [done, setDone]           = useState(false);
  const [fontsReady, setFontsReady] = useState(false);

  const canvasRef    = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const debounceRef  = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load fonts on mount
  useEffect(() => {
    loadBirthdayFonts().finally(() => setFontsReady(true));
  }, []);

  // Live preview (debounced)
  const triggerRender = useCallback(() => {
    if (!fontsReady) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const warn = await renderBirthdayCanvas(canvas, name, bodyText, imageUrl);
      setWarning(warn);
    }, 300);
  }, [fontsReady, name, bodyText, imageUrl]);

  useEffect(() => { triggerRender(); }, [triggerRender]);

  // ── Actions ───────────────────────────────────────────────────────────────

  const handleCreate = async () => {
    if (!canvasRef.current || rendering) return;
    setRendering(true);
    const warn = await renderBirthdayCanvas(canvasRef.current, name, bodyText, imageUrl);
    setWarning(warn);
    setRendering(false);
  };

  const handleDownload = async () => {
    if (!canvasRef.current || rendering) return;
    setRendering(true);
    const warn = await renderBirthdayCanvas(canvasRef.current, name, bodyText, imageUrl);
    setWarning(warn);
    setRendering(false);
    if (warn) return;

    const a   = document.createElement("a");
    a.href     = canvasRef.current.toDataURL("image/png");
    a.download = `aniversario-${normalizeName(name)}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setDone(true);
    setTimeout(() => setDone(false), 3000);
  };

  const handleClear = () => {
    setName(""); setBodyText(""); setImageUrl(null);
    setWarning(null); setDone(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRestoreText = () => setBodyText(DEFAULT_TEXT);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    setImageUrl(URL.createObjectURL(file));
  };

  const canCreate = !!name.trim() && !!bodyText.trim();

  // ── Render ────────────────────────────────────────────────────────────────

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* Recipient */}
      <Field label="Destinatário">
        <input
          style={inputStyle}
          placeholder="Nome do aniversariante"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>

      {/* Body text */}
      <Field label="Texto do documento">
        <textarea
          style={{ ...inputStyle, minHeight: 130, resize: "vertical", lineHeight: 1.65 } as React.CSSProperties}
          value={bodyText}
          onChange={(e) => setBodyText(e.target.value)}
          placeholder="Mensagem de aniversário..."
        />
      </Field>

      {/* Image upload */}
      <Field label="Imagem do aniversariante">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={handleImageUpload}
        />
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 8 }}>
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{
              fontFamily: "'InterTight', Arial, sans-serif",
              fontSize: 11, letterSpacing: "0.1em",
              color: imageUrl ? "#4ADE80" : "#9A9A9A",
              border: `1px dashed ${imageUrl ? "#4ADE80" : "#3A3A3A"}`,
              borderRadius: 4, padding: "9px 18px",
              backgroundColor: "transparent", cursor: "pointer",
              display: "flex", alignItems: "center", gap: 8,
              transition: "all 180ms",
            }}
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
              <polyline points="17 8 12 3 7 8"/>
              <line x1="12" y1="3" x2="12" y2="15"/>
            </svg>
            {imageUrl ? "✓ Foto carregada" : "Upload da foto"}
          </button>
          {imageUrl && (
            <button
              onClick={() => { if (imageUrl) URL.revokeObjectURL(imageUrl); setImageUrl(null); if (fileInputRef.current) fileInputRef.current.value = ""; }}
              style={{
                fontFamily: "'InterTight', Arial, sans-serif",
                fontSize: 10, letterSpacing: "0.1em",
                textTransform: "uppercase", color: "#6A6A6A",
                backgroundColor: "transparent", border: "1px solid #3A3A3A",
                borderRadius: 4, padding: "5px 10px", cursor: "pointer",
              }}
            >
              Remover
            </button>
          )}
        </div>
      </Field>

      {/* Warning */}
      {warning && (
        <p style={{
          fontFamily: "'InterTight', Arial, sans-serif",
          fontSize: 11, color: "#F59E0B", letterSpacing: "0.04em",
          padding: "8px 12px", border: "1px solid rgba(245,158,11,0.25)",
          borderRadius: 4, backgroundColor: "rgba(245,158,11,0.05)", margin: 0,
        }}>
          ⚠ {warning}
        </p>
      )}

      {/* Preview */}
      <Field label="Preview — 1080 × 1350 px">
        <div style={{
          marginTop: 8, border: "1px solid #2A2A2A", borderRadius: 4,
          overflow: "hidden", backgroundColor: "#0B0D0C",
          display: "flex", justifyContent: "center",
        }}>
          <canvas
            ref={canvasRef}
            width={W}
            height={H}
            style={{ width: "100%", height: "auto", display: "block" }}
          />
        </div>
        {!fontsReady && (
          <p style={{
            fontFamily: "'InterTight', Arial, sans-serif",
            fontSize: 10, color: "#6A6A6A",
            marginTop: 6, textAlign: "center", letterSpacing: "0.1em",
          }}>
            Carregando fontes…
          </p>
        )}
      </Field>

      {/* Actions */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "1fr 1fr auto auto",
        gap: 8, paddingTop: 16, borderTop: "1px solid #2A2A2A",
      }}>
        {/* CRIAR */}
        <button
          onClick={handleCreate}
          disabled={!canCreate || rendering}
          style={{
            fontFamily: "'InterTight', Arial, sans-serif",
            fontSize: 11, letterSpacing: "0.22em", fontWeight: 700,
            textTransform: "uppercase", padding: "10px 0",
            borderRadius: 4, border: "none",
            backgroundColor: canCreate && !rendering ? "#FA3738" : "#2A2A2A",
            color: canCreate && !rendering ? "#ffffff" : "#5A5A5A",
            cursor: canCreate && !rendering ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            transition: "all 220ms cubic-bezier(.16,1,.3,1)",
          }}
        >
          {rendering ? <><Spinner />Gerando</> : "Criar"}
        </button>

        {/* BAIXAR PNG */}
        <button
          onClick={handleDownload}
          disabled={!canCreate || rendering}
          style={{
            fontFamily: "'InterTight', Arial, sans-serif",
            fontSize: 11, letterSpacing: "0.14em", fontWeight: 600,
            textTransform: "uppercase", padding: "10px 0",
            borderRadius: 4, border: "1px solid",
            borderColor: done ? "#4ADE80" : canCreate ? "#3A3A3A" : "#2A2A2A",
            backgroundColor: done ? "rgba(74,222,128,0.08)" : "transparent",
            color: done ? "#4ADE80" : canCreate ? "#9A9A9A" : "#3A3A3A",
            cursor: canCreate && !rendering ? "pointer" : "not-allowed",
            display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
            transition: "all 220ms cubic-bezier(.16,1,.3,1)",
          }}
        >
          {done ? "✓ Baixado" : "Baixar PNG"}
        </button>

        {/* RESTAURAR */}
        <button
          onClick={handleRestoreText}
          title="Restaurar texto padrão"
          style={{
            fontFamily: "'InterTight', Arial, sans-serif",
            fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
            padding: "10px 14px", borderRadius: 4,
            border: "1px solid #2A2A2A", backgroundColor: "transparent",
            color: "#6A6A6A", cursor: "pointer", whiteSpace: "nowrap",
          }}
        >
          Restaurar
        </button>

        {/* LIMPAR */}
        <button
          onClick={handleClear}
          title="Limpar todos os campos"
          style={{
            fontFamily: "'InterTight', Arial, sans-serif",
            fontSize: 10, letterSpacing: "0.1em", textTransform: "uppercase",
            padding: "10px 14px", borderRadius: 4,
            border: "1px solid #2A2A2A", backgroundColor: "transparent",
            color: "#6A6A6A", cursor: "pointer",
          }}
        >
          Limpar
        </button>
      </div>

      {!canCreate && (
        <p style={{
          fontFamily: "'InterTight', Arial, sans-serif",
          fontSize: 10, color: "#5A5A5A", textAlign: "center",
          marginTop: -8, letterSpacing: "0.05em",
        }}>
          Preencha o nome e o texto para gerar
        </p>
      )}
    </div>
  );
}

function Spinner() {
  return (
    <svg
      style={{ animation: "spin 0.8s linear infinite" } as React.CSSProperties}
      width="11" height="11" viewBox="0 0 24 24" fill="none"
    >
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>
      <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25"/>
      <path d="M12 2a10 10 0 0 1 10 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
