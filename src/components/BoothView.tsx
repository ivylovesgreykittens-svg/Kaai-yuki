import React, { useEffect, useRef, useState } from 'react';
import { Check, Download } from 'lucide-react';
import {
  BoothCornerMark,
  BoothFilter,
  BoothFrameStyle,
} from '../types';
import {
  BOOTH_CAPTION_PRESETS,
  BOOTH_CORNER_MARKS,
  BOOTH_FILTERS,
  BOOTH_FRAMES,
  PLUSH_IMAGE_SRC,
} from '../data/companionData';

interface BoothViewProps {
  buddyName: string;
  polaroidsSaved: number;
  onSaved: () => void;
}

const FILTER_MAP: Record<BoothFilter, string> = {
  original: 'none',
  warm: 'sepia(0.18) saturate(1.08) contrast(1.03) brightness(1.02)',
  rose: 'saturate(1.06) brightness(1.03) hue-rotate(-6deg)',
  mono: 'grayscale(1) contrast(1.08) brightness(1.04)',
};

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const targetRatio = w / h;
  let sx = 0;
  let sy = 0;
  let sw = img.naturalWidth;
  let sh = img.naturalHeight;

  if (imgRatio > targetRatio) {
    sw = sh * targetRatio;
    sx = (img.naturalWidth - sw) / 2;
  } else {
    sh = sw / targetRatio;
    sy = (img.naturalHeight - sh) * 0.2;
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines = 2
) {
  const words = text.split(/\s+/);
  let line = '';
  const lines: string[] = [];

  for (const word of words) {
    const testLine = line ? `${line} ${word}` : word;
    if (ctx.measureText(testLine).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = testLine;
    }
  }
  if (line) lines.push(line);

  lines.slice(0, maxLines).forEach((ln, idx) => {
    ctx.fillText(ln, x, y + idx * lineHeight);
  });
}

export function BoothView({ buddyName, polaroidsSaved, onSaved }: BoothViewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [loadedImg, setLoadedImg] = useState<HTMLImageElement | null>(null);
  const [imgError, setImgError] = useState(false);

  const [frame, setFrame] = useState<BoothFrameStyle>('polaroid');
  const [filter, setFilter] = useState<BoothFilter>('original');
  const [cornerMark, setCornerMark] = useState<BoothCornerMark>('ON DUTY');
  const [caption, setCaption] = useState(BOOTH_CAPTION_PRESETS[0]);
  const [showDate, setShowDate] = useState(true);
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      setLoadedImg(img);
      setImgError(false);
    };
    img.onerror = () => setImgError(true);
    img.src = PLUSH_IMAGE_SRC;
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 900;
    canvas.width = W;
    canvas.height = H;

    const todayStr = new Date()
      .toISOString()
      .slice(0, 10)
      .replace(/-/g, '.');

    ctx.clearRect(0, 0, W, H);

    // Base card background per frame style
    if (frame === 'polaroid') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = '#e5dfd9';
      ctx.lineWidth = 4;
      ctx.strokeRect(2, 2, W - 4, H - 4);
    } else if (frame === 'ticket') {
      ctx.fillStyle = '#fbf7ee';
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = '#c82834';
      ctx.lineWidth = 6;
      ctx.strokeRect(24, 24, W - 48, H - 48);
      ctx.lineWidth = 2;
      ctx.strokeRect(36, 36, W - 72, H - 72);

      // Ticket notches
      ctx.fillStyle = '#f7f5f2';
      ctx.beginPath();
      ctx.arc(0, 725, 22, 0, Math.PI * 2);
      ctx.arc(W, 725, 22, 0, Math.PI * 2);
      ctx.fill();

      // Perforation line
      ctx.save();
      ctx.setLineDash([8, 10]);
      ctx.strokeStyle = '#d3c6b5';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(46, 725);
      ctx.lineTo(W - 46, 725);
      ctx.stroke();
      ctx.restore();
    } else if (frame === 'stamp') {
      ctx.fillStyle = '#fcf0f2';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#c82834';
      ctx.fillRect(0, 0, W, 22);
      ctx.fillRect(0, H - 22, W, 22);

      ctx.strokeStyle = '#e6c5c9';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 42, W - 56, H - 84);
    } else if (frame === 'checker') {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, W, H);
      const cell = 36;
      for (let y = 0; y < H; y += cell) {
        for (let x = 0; x < W; x += cell) {
          const isBorder = x < cell * 1.5 || x >= W - cell * 1.5 || y < cell * 1.5 || y >= H - cell * 5;
          if (isBorder && (Math.floor(x / cell) + Math.floor(y / cell)) % 2 === 0) {
            ctx.fillStyle = '#c82834';
            ctx.fillRect(x, y, cell, cell);
          } else if (isBorder) {
            ctx.fillStyle = '#f9e3e6';
            ctx.fillRect(x, y, cell, cell);
          }
        }
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(46, 46, W - 92, H - 92);
    }

    // Photo window coordinates
    const photoX = frame === 'checker' ? 68 : 56;
    const photoY = frame === 'ticket' ? 104 : frame === 'stamp' ? 76 : 56;
    const photoW = W - photoX * 2;
    const photoH = frame === 'ticket' ? 592 : 636;

    // Header strip on ticket
    if (frame === 'ticket') {
      ctx.fillStyle = '#c82834';
      ctx.font = '600 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillText('KAAI YUKI LINE · NO. 014', 56, 80);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#675e5b';
      ctx.fillText(buddyName.toUpperCase(), W - 56, 80);
    }

    // Draw photo frame background
    ctx.save();
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, frame === 'polaroid' ? 6 : 12);
    ctx.clip();
    ctx.fillStyle = '#f4f2ef';
    ctx.fillRect(photoX, photoY, photoW, photoH);

    if (loadedImg) {
      ctx.filter = FILTER_MAP[filter];
      drawCoverImage(ctx, loadedImg, photoX, photoY, photoW, photoH);
      ctx.filter = 'none';
    } else {
      ctx.fillStyle = '#675e5b';
      ctx.font = '500 22px "DM Sans", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(
        imgError ? 'Photo could not load' : 'Loading portrait…',
        photoX + photoW / 2,
        photoY + photoH / 2
      );
    }
    ctx.restore();

    // Subtle hairline around photo
    ctx.save();
    drawRoundedRect(ctx, photoX, photoY, photoW, photoH, frame === 'polaroid' ? 6 : 12);
    ctx.strokeStyle = 'rgba(31, 27, 26, 0.08)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();

    // Corner stamp mark on photo
    if (cornerMark !== 'NONE') {
      ctx.save();
      ctx.translate(photoX + photoW - 96, photoY + 62);
      ctx.rotate(0.1);
      ctx.strokeStyle = '#c82834';
      ctx.lineWidth = 4;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
      drawRoundedRect(ctx, -74, -26, 148, 52, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#c82834';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(cornerMark, 0, 1);
      ctx.restore();
    }

    // Caption area
    const textX = frame === 'checker' ? 76 : 58;
    const textTop = frame === 'ticket' ? 772 : 738;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillStyle = '#1f1b1a';
    ctx.font = '600 32px "Bricolage Grotesque", sans-serif';
    wrapText(ctx, caption.trim() || buddyName, textX, textTop, W - textX * 2 - (showDate ? 140 : 0), 38, 2);

    ctx.fillStyle = '#675e5b';
    ctx.font = '500 18px "JetBrains Mono", monospace';
    ctx.fillText(buddyName, textX, H - (frame === 'stamp' ? 76 : 62));

    if (showDate) {
      ctx.textAlign = 'right';
      ctx.fillStyle = '#c82834';
      ctx.font = '500 18px "JetBrains Mono", monospace';
      ctx.fillText(todayStr, W - textX, H - (frame === 'stamp' ? 76 : 62));
    }
  }, [loadedImg, imgError, frame, filter, cornerMark, caption, buddyName, showDate]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const safeName = buddyName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || 'plushie';
    const dataUrl = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${safeName}-${frame}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    onSaved();
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2200);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Live Canvas Preview */}
      <section className="lg:col-span-6 flex flex-col items-center">
        <div className="w-full max-w-[460px] rounded-2xl border border-[#e5dfd9] bg-[#efece7] p-4 sm:p-6">
          <canvas
            ref={canvasRef}
            className="w-full h-auto block rounded-md shadow-[0_14px_30px_-14px_rgba(31,27,26,0.22)]"
            aria-label={`Printable card preview featuring ${buddyName}`}
          />
        </div>
        <p className="mt-3 text-xs text-[#675e5b] tabular-nums">
          720 × 900 PNG · {polaroidsSaved} saved so far
        </p>
      </section>

      {/* Customization Controls */}
      <section className="lg:col-span-6 flex flex-col gap-6">
        <div className="border-b border-[#e5dfd9] pb-5">
          <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#1f1b1a]">
            Photo Booth
          </h1>
          <p className="mt-1.5 text-[15px] text-[#675e5b]">
            Turn her photo into a printable polaroid, station ticket, or diner mood card.
          </p>
        </div>

        <div className="rounded-2xl border border-[#e5dfd9] bg-[#ffffff] p-5 sm:p-6 flex flex-col gap-5">
          {/* Frame */}
          <div>
            <span className="block text-xs font-medium text-[#675e5b] mb-2">
              Frame style
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#efece7]">
              {BOOTH_FRAMES.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFrame(opt.id)}
                  className={`min-h-[40px] rounded-lg px-2.5 text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                    frame === opt.id
                      ? 'bg-[#ffffff] text-[#1f1b1a] shadow-sm'
                      : 'text-[#675e5b] hover:text-[#1f1b1a]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Photo Tone */}
          <div>
            <span className="block text-xs font-medium text-[#675e5b] mb-2">
              Photo tone
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-xl bg-[#efece7]">
              {BOOTH_FILTERS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setFilter(opt.id)}
                  className={`min-h-[40px] rounded-lg px-2.5 text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                    filter === opt.id
                      ? 'bg-[#ffffff] text-[#1f1b1a] shadow-sm'
                      : 'text-[#675e5b] hover:text-[#1f1b1a]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Stamp Mark */}
          <div>
            <span className="block text-xs font-medium text-[#675e5b] mb-2">
              Corner stamp
            </span>
            <div className="flex flex-wrap gap-1.5">
              {BOOTH_CORNER_MARKS.map((mark) => (
                <button
                  key={mark}
                  type="button"
                  onClick={() => setCornerMark(mark)}
                  className={`min-h-[38px] rounded-lg border px-3 text-xs font-mono font-medium transition cursor-pointer whitespace-nowrap ${
                    cornerMark === mark
                      ? 'border-[#c82834] bg-[#fcf0f2] text-[#c82834]'
                      : 'border-[#e5dfd9] bg-[#ffffff] text-[#675e5b] hover:text-[#1f1b1a]'
                  }`}
                >
                  {mark}
                </button>
              ))}
            </div>
          </div>

          {/* Caption */}
          <div>
            <label
              htmlFor="booth-caption"
              className="block text-xs font-medium text-[#675e5b] mb-2"
            >
              Caption
            </label>
            <input
              id="booth-caption"
              type="text"
              maxLength={64}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Write a short mood line..."
              className="min-h-[44px] w-full rounded-xl border border-[#e5dfd9] bg-[#f7f5f2] px-3.5 text-sm text-[#1f1b1a] focus:border-[#c82834] focus:bg-[#ffffff] focus:outline-none"
            />
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {BOOTH_CAPTION_PRESETS.slice(0, 4).map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setCaption(preset)}
                  className="text-xs text-[#675e5b] hover:text-[#c82834] underline underline-offset-2 cursor-pointer mr-2"
                >
                  {preset}
                </button>
              ))}
            </div>
          </div>

          {/* Date toggle + Download */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pt-2 border-t border-[#efeae4]">
            <label className="inline-flex items-center gap-2.5 text-sm text-[#1f1b1a] cursor-pointer select-none min-h-[40px]">
              <input
                type="checkbox"
                checked={showDate}
                onChange={(e) => setShowDate(e.target.checked)}
                className="h-4 w-4 accent-[#c82834] cursor-pointer"
              />
              Print today’s date
            </label>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!loadedImg}
              className="min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#c82834] px-6 text-sm font-medium text-white hover:bg-[#ad202b] disabled:opacity-50 active:scale-[0.98] transition cursor-pointer whitespace-nowrap"
            >
              {savedFeedback ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
              {savedFeedback ? 'Downloaded PNG' : 'Download PNG'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
