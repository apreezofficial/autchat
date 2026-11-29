'use client';

import { useEffect, useRef, type CSSProperties } from 'react';

// Heading that assembles from dot-matrix pixels in the brand palette (left to right, with noise), then crossfades into real text.
// Real text is in the DOM from the start (SEO, screen readers); a CSS fallback reveals it if JS never runs.
const PALETTE = [
  ...Array(12).fill('#1d71ea'),
  ...Array(6).fill('#6ca3f1'),
  ...Array(4).fill('#1655b0'),
  ...Array(3).fill('#d94821'),
  ...Array(3).fill('#bcc658'),
  '#cbc7c5',
];

type Pixel = { x: number; y: number; t0: number; t1: number; color: string; size: number };

export default function PixelHeading({ lines }: { lines: string[] }) {
  const h1 = useRef<HTMLHeadingElement>(null);
  const text = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = h1.current!,
      tx = text.current!,
      cv = canvas.current!;
    const reveal = () => {
      tx.style.animation = 'none';
      tx.style.opacity = '1';
      cv.style.display = 'none';
    };
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.innerWidth < 640) {
      reveal();
      return;
    }

    let raf = 0;
    let cancelled = false;

    const run = () => {
      if (cancelled) return;
      const rect = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      const pad = 12;
      const W = Math.ceil(rect.width + pad * 2);
      const H = Math.ceil(rect.height + pad * 2);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = W * dpr;
      cv.height = H * dpr;
      cv.style.width = `${W}px`;
      cv.style.height = `${H}px`;
      cv.style.left = `${-pad}px`;
      cv.style.top = `${-pad}px`;

      // 1) draw the real text into an offscreen mask, positioned exactly where the DOM lines are
      const off = document.createElement('canvas');
      off.width = W;
      off.height = H;
      const o = off.getContext('2d', { willReadFrequently: true })!;
      o.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      (o as unknown as { letterSpacing: string }).letterSpacing = cs.letterSpacing;
      o.fillStyle = '#000';
      o.textAlign = 'center';
      o.textBaseline = 'alphabetic';
      tx.querySelectorAll<HTMLElement>('[data-w]').forEach((s) => {
        const r = s.getBoundingClientRect();
        const m = o.measureText(s.textContent || '');
        const asc = m.fontBoundingBoxAscent ?? parseFloat(cs.fontSize) * 0.9;
        const desc = m.fontBoundingBoxDescent ?? parseFloat(cs.fontSize) * 0.25;
        const lineH = (s.parentElement as HTMLElement).getBoundingClientRect().height;
        const top = (s.parentElement as HTMLElement).getBoundingClientRect().top - rect.top + pad;
        o.fillText(
          s.textContent || '',
          r.left - rect.left + pad + r.width / 2,
          top + (lineH - (asc + desc)) / 2 + asc
        );
      });

      // 2) sample the mask into a coarse grid of pixels
      const cell = Math.max(3, Math.round(parseFloat(cs.fontSize) / 10));
      const data = o.getImageData(0, 0, W, H).data;
      const pixels: Pixel[] = [];
      for (let cy = 0; cy < H; cy += cell) {
        for (let cx = 0; cx < W; cx += cell) {
          let sum = 0,
            n = 0;
          for (let y = cy; y < Math.min(cy + cell, H); y++) {
            for (let x = cx; x < Math.min(cx + cell, W); x++) {
              sum += data[(y * W + x) * 4 + 3];
              n++;
            }
          }
          if (sum / n / 255 < 0.35) continue;
          const k = cx / W;
          pixels.push({
            x: cx,
            y: cy,
            t0: k * 700 + Math.random() * 450,
            t1: 1150 + k * 250 + Math.random() * 350,
            color: PALETTE[Math.floor(Math.random() * PALETTE.length)],
            size: cell - 1,
          });
        }
      }

      // 3) animate
      const ctx = cv.getContext('2d')!;
      ctx.scale(dpr, dpr);
      const start = performance.now();
      const END = 2000;
      const clamp = (v: number) => Math.max(0, Math.min(1, v));

      const frame = (now: number) => {
        if (cancelled) return;
        const t = (now - start) * 2.3;
        ctx.clearRect(0, 0, W, H);
        for (const p of pixels) {
          const inA = clamp((t - p.t0) / 140);
          const outA = 1 - clamp((t - p.t1) / 220);
          const a = inA * outA;
          if (a <= 0) continue;
          const s = p.size * (0.55 + 0.45 * inA);
          ctx.globalAlpha = a;
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x + (p.size - s) / 2, p.y + (p.size - s) / 2, s, s);
        }
        ctx.globalAlpha = 1;
        tx.style.opacity = String(clamp((t - 1250) / 600));
        if (t < END) raf = requestAnimationFrame(frame);
        else reveal();
      };
      tx.style.animation = 'none';
      raf = requestAnimationFrame(frame);
    };

    (document.fonts?.ready ?? Promise.resolve()).then(run);
    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <h1 ref={h1}>
      <div
        ref={text}
        className="px-text"
        style={{ animation: 'pixel-fallback 0.01s 3.2s forwards' }}
      >
        {lines.map((l, lineIndex) => (
          <span key={l} data-line className="ph-line">
            <span data-w style={{ display: 'inline-block' }}>
              {l.split(' ').map((word, wordIndex) => (
                <span key={wordIndex}>
                  {wordIndex > 0 && ' '}
                  <span
                    data-wave-word
                    style={{ '--wave-index': lineIndex * 4 + wordIndex } as CSSProperties}
                  >
                    {word}
                  </span>
                </span>
              ))}
            </span>
          </span>
        ))}
      </div>
      <canvas ref={canvas} className="px-canvas" aria-hidden="true" />
    </h1>
  );
}
