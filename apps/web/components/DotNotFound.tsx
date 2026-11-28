'use client';

import { useEffect, useRef } from 'react';

const G: Record<string, string[]> = {
  '4': ['10010', '10010', '10010', '11111', '00010', '00010', '00010'],
  '0': ['01110', '10001', '10011', '10101', '11001', '10001', '01110'],
};
const TEXT = '404';

export default function DotNotFound() {
  const wrap = useRef<HTMLDivElement>(null);
  const cv = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = cv.current!;
    const box = wrap.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let dots: { x: number; y: number; on: boolean; k: number }[] = [];
    let step = 14;
    const mouse = { x: -999, y: -999, last: 0, real: false };
    let raf = 0;

    function build() {
      const r = box.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width;
      h = r.height;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      step = Math.max(8, Math.min(30, Math.floor((w * 0.62) / 19)));
      const cols = Math.floor(w / step);
      const rows = Math.floor(h / step);
      const gw = TEXT.length * 5 + (TEXT.length - 1) * 2;
      const ox = Math.floor((cols - gw) / 2);
      const oy = Math.floor((rows - 7) / 2) - 2;
      dots = [];
      for (let cy = 0; cy < rows; cy++)
        for (let cx = 0; cx < cols; cx++) {
          let on = false;
          const lx = cx - ox;
          const ly = cy - oy;
          if (ly >= 0 && ly < 7 && lx >= 0 && lx < gw) {
            const gi = Math.floor(lx / 7);
            const gx = lx % 7;
            if (gx < 5) on = G[TEXT[gi]][ly][gx] === '1';
          }
          // faint background field, shaped like loose land masses
          const n = Math.sin(cx * 0.31 + 1) + Math.cos(cy * 0.37) + Math.sin((cx + cy) * 0.17);
          const bg =
            n > 1.15 &&
            (cx % 2 === 0 || cy % 2 === 0) &&
            Math.hypot(cx - cols / 2, cy - rows / 2) > 9;
          if (on || bg) dots.push({ x: cx * step + step / 2, y: cy * step + step / 2, on, k: 0 });
        }
    }

    function frame(t: number) {
      ctx.clearRect(0, 0, w, h);
      const idle = t - mouse.last > 2200;
      let px = mouse.x;
      let py = mouse.y;
      if (idle) {
        px = w / 2 + Math.cos(t / 1500) * w * 0.34;
        py = h / 2 + Math.sin(t / 1100) * h * 0.22;
      }
      const R = step * 6;
      for (const d of dots) {
        const dist = Math.hypot(d.x - px, d.y - py);
        const near = Math.max(0, 1 - dist / R);
        d.k += (near - d.k) * 0.18;
        const r = (d.on ? step * 0.33 : step * 0.15) * (1 + d.k * 0.9);
        const off = d.k * 3;
        const ang = Math.atan2(d.y - py, d.x - px);
        ctx.beginPath();
        ctx.arc(d.x + Math.cos(ang) * off, d.y + Math.sin(ang) * off, r, 0, Math.PI * 2);
        ctx.fillStyle =
          d.k > 0.35 ? (d.on ? '#1D71EA' : '#D94821') : d.on ? '#141415' : 'rgb(29 113 234 / 0.2)';
        ctx.fill();
      }
      if (idle || mouse.real) {
        ctx.save();
        ctx.translate(px, py);
        ctx.fillStyle = '#1D71EA';
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(14, 5.5);
        ctx.lineTo(8.2, 7.7);
        ctx.lineTo(5.8, 14);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
      if (!reduce) raf = requestAnimationFrame(frame);
    }

    const move = (e: PointerEvent) => {
      const r = box.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
      mouse.last = performance.now();
      mouse.real = false;
    };
    build();
    window.addEventListener('resize', build);
    window.addEventListener('pointermove', move);
    if (reduce) frame(0);
    else raf = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', build);
      window.removeEventListener('pointermove', move);
    };
  }, []);

  return (
    <div ref={wrap} className="nf-art" role="img" aria-label="404">
      <canvas ref={cv} />
    </div>
  );
}
