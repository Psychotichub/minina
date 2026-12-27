import { useEffect, useRef } from 'react';
import {
  BANDS,
  BASE_SIZE,
  INTERVAL,
  R0,
  R_MAX,
  RING,
  SANS,
  SERIF,
  TICK_MS,
  clamp,
  hx,
  mix,
  palette,
  type RGB,
  type WheelConfig,
} from './wheels';

interface WheelCanvasProps {
  config: WheelConfig;
}

interface Star {
  x: number;
  y: number;
  b: number;
  sz: number;
  color: string;
}

interface Spoke {
  text: string;
  th: number;
  color: RGB;
  born: number | null;
}

function createRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function WheelCanvas({ config }: WheelCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const {
      phrases,
      spokes: spokeCount,
      bgTop,
      bgBot,
      bgc,
      cream,
      gold,
      flash,
      stops,
      title1,
      title2,
      decoration,
    } = config;
    const N = phrases.length;
    const rng = createRng(7);

    // Precompute gradient band colors
    const bandColors: string[] = [];
    for (let i = 0; i < BANDS; i++) {
      bandColors.push(hx(mix(bgTop, bgBot, Math.pow(i / (BANDS - 1), 1.4))));
    }
    const bgTopHex = hx(bgTop);
    const bgBotHex = hx(bgBot);
    const goldHex = hx(gold);
    const ringInner1 = hx(mix(bgTop, gold, 0.35));
    const ringInner2 = hx(mix(bgTop, gold, 0.12));
    const ringOuter = hx(mix(bgTop, gold, 0.18));

    // Seeded stars outside the wheel ring (matching r.Random(7) logic)
    const stars: Star[] = [];
    const sizes = [0.8, 1, 1, 1.4];
    for (let i = 0; i < 90; i++) {
      const x = -400 + rng() * 800;
      const y = -400 + rng() * 800;
      if (Math.hypot(x, y) < 372) continue;
      const b = 0.15 + rng() * 0.35;
      const sz = sizes[Math.floor(rng() * sizes.length)];
      stars.push({
        x,
        y,
        b,
        sz,
        color: hx(mix(bgc, cream, b)),
      });
    }

    // Measure spoke font size (9pt -> 12px down to 6pt -> 8px)
    let spokeFontPx = 12;
    while (spokeFontPx > 8) {
      ctx.font = `${spokeFontPx}px ${SANS}`;
      let maxW = 0;
      for (const p of phrases) {
        const w = ctx.measureText(p).width;
        if (w > maxW) maxW = w;
      }
      if (maxW <= R_MAX - R0) break;
      spokeFontPx -= 0.5;
    }

    // Initialize spokes
    const spokes: Spoke[] = [];
    for (let i = 0; i < spokeCount; i++) {
      const th = Math.PI / 2 - (2 * Math.PI * i) / spokeCount;
      spokes.push({
        text: phrases[i],
        th,
        color: palette(stops, i / (spokeCount - 1)),
        born: null,
      });
    }

    // Animation state (matches Tkinter script state exactly)
    let tick = 0;
    let rot = 0.0;
    let shown = 0;
    let cur: number | null = null;
    let curT = 0;
    let doneT: number | null = null;
    let started = false;
    let elapsedSinceStart = 0;
    let accumulator = 0;
    let lastTime = performance.now();
    let rafId = 0;

    const showCenter = (idx: number) => {
      cur = idx;
      curT = tick;
    };

    const stepSimulation = () => {
      tick += 1;
      rot -= 0.0006 + (shown >= N ? 0.0006 : 0);

      if (shown < N && tick % INTERVAL === 0) {
        const sp = spokes[shown % spokeCount];
        sp.text = phrases[shown];
        sp.born = tick;
        showCenter(shown);
        shown += 1;
        if (shown === N) {
          doneT = tick;
        }
      }

      if (doneT !== null && tick - doneT > 150 && tick - curT > 170) {
        const candidates = N - 1;
        let pick = Math.floor(rng() * candidates);
        if (cur !== null && pick >= cur) pick += 1;
        showCenter(pick);
      }

      if (stars.length > 0) {
        for (let t = 0; t < 2; t++) {
          const st = stars[Math.floor(rng() * stars.length)];
          const mult = 0.4 + rng() * 0.9;
          st.color = hx(mix(bgc, cream, st.b * mult));
        }
      }
    };

    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
    };

    resize();
    window.addEventListener('resize', resize);

    const draw = () => {
      const dpr = window.devicePixelRatio || 1;
      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      const scale = Math.min(w, h) / BASE_SIZE;

      ctx.save();
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      ctx.translate(w / 2, h / 2);
      ctx.scale(scale, scale);

      const halfW = w / (2 * scale) + 2;
      const halfH = h / (2 * scale) + 2;

      // Translucent dusk gradient overlay so the background video shows through
      ctx.save();
      ctx.globalAlpha = 0.45;
      if (halfH > 420) {
        ctx.fillStyle = bgTopHex;
        ctx.fillRect(-halfW, -halfH, halfW * 2, halfH - 420);
      }
      const bandH = 840 / BANDS;
      for (let i = 0; i < BANDS; i++) {
        const y0 = -420 + bandH * i;
        ctx.fillStyle = bandColors[i];
        ctx.fillRect(-halfW, y0, halfW * 2, bandH + 1);
      }
      if (halfH > 420) {
        ctx.fillStyle = bgBotHex;
        ctx.fillRect(-halfW, 420, halfW * 2, halfH - 420);
      }
      ctx.restore();

      // Twinkling stars
      for (const st of stars) {
        ctx.beginPath();
        ctx.arc(st.x, st.y, st.sz, 0, Math.PI * 2);
        ctx.fillStyle = st.color;
        ctx.fill();
      }

      // Concentric gold rings
      const drawCircleOutline = (rad: number, color: string, width: number) => {
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.stroke();
      };
      drawCircleOutline(R0 - 14, ringInner1, 1);
      drawCircleOutline(R0 - 19, ringInner2, 1);
      drawCircleOutline(RING, ringOuter, 1);

      // Outer progress arc starting at 12 o'clock going clockwise
      if (shown > 0) {
        const frac = Math.max(0.0001, Math.min(0.9997, shown / N));
        ctx.beginPath();
        ctx.arc(0, 0, RING, -Math.PI / 2, -Math.PI / 2 + frac * Math.PI * 2);
        ctx.strokeStyle = goldHex;
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Rotating spokes
      const sweep = (tick * 0.22) % spokeCount;
      ctx.font = `${spokeFontPx}px ${SANS}`;
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(15, 3, 10, 0.8)';
      ctx.shadowBlur = 4;
      const twoPi = Math.PI * 2;

      for (let i = 0; i < spokeCount; i++) {
        const sp = spokes[i];
        if (sp.born === null) continue;

        const u = clamp((tick - sp.born) / 40);
        const e = 1 - Math.pow(1 - u, 3);
        const slide = (1 - e) * 18;

        let a = (sp.th + rot) % twoPi;
        if (a < 0) a += twoPi;
        const rr = R0 + slide;
        const x = rr * Math.cos(a);
        const y = -rr * Math.sin(a);

        let glow = 0.0;
        if (doneT !== null) {
          let d = Math.abs(i - sweep);
          d = Math.min(d, spokeCount - d);
          glow = Math.exp(-Math.pow(d / 3.0, 2)) * 0.65;
        }
        const pop = u < 0.6 ? 0.9 * Math.sin(Math.PI * clamp((u - 0.1) / 0.5)) : 0;
        const col = mix(sp.color, flash, Math.max(glow, pop));

        ctx.save();
        ctx.globalAlpha = Math.max(0.01, e * 0.95);
        ctx.translate(x, y);
        if (a > Math.PI / 2 && a < (3 * Math.PI) / 2) {
          ctx.rotate(-(a + Math.PI));
          ctx.textAlign = 'right';
        } else {
          ctx.rotate(-a);
          ctx.textAlign = 'left';
        }
        ctx.fillStyle = hx(col);
        ctx.fillText(sp.text, 0, 0);
        ctx.restore();
      }

      // Centre titles
      const k = clamp((tick - 8) / 40);
      ctx.shadowBlur = 8;
      ctx.font = `bold 10.7px ${SANS}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.save();
      ctx.globalAlpha = k * 0.9;
      ctx.fillStyle = goldHex;
      ctx.fillText(title1, 0, -72);
      ctx.fillText(title2, 0, -56);
      ctx.restore();

      // Centre decoration: gold rule (main.py) or beating heart (love.py)
      ctx.save();
      ctx.globalAlpha = k;
      if (decoration === 'rule') {
        ctx.beginPath();
        ctx.moveTo(-26, 52);
        ctx.lineTo(26, 52);
        ctx.strokeStyle = hx(mix(bgc, gold, 0.5));
        ctx.lineWidth = 1;
        ctx.stroke();
      } else {
        const beat = Math.floor(5 * Math.pow(Math.max(0, Math.sin(tick * 0.09)), 6));
        const heartPx = ((16 + beat) * 96) / 72;
        ctx.font = `${heartPx}px ${SANS}`;
        ctx.fillStyle = hx([1.0, 0.34, 0.45]);
        ctx.fillText('\u2665', 0, 48);
      }
      ctx.restore();

      // Active centre phrase & counter
      if (cur !== null) {
        const fe = clamp((tick - curT) / 14);
        const phraseColor = hx(mix(cream, spokes[cur % spokeCount].color, 0.18));

        ctx.save();
        ctx.globalAlpha = fe;
        ctx.font = `italic 25.3px ${SERIF}`;
        ctx.fillStyle = phraseColor;
        const lines = wrapText(ctx, phrases[cur], 250);
        const lineHeight = 30;
        const startY = -2 - ((lines.length - 1) * lineHeight) / 2;
        for (let li = 0; li < lines.length; li++) {
          ctx.fillText(lines[li], 0, startY + li * lineHeight);
        }

        ctx.font = `bold 12px ${SANS}`;
        ctx.fillStyle = hx(mix(gold, cream, 0.15));
        ctx.fillText(`N\u00b0 ${String(cur + 1).padStart(3, '0')}`, 0, 72);
        ctx.restore();
      }

      ctx.restore();
    };

    const loop = (now: number) => {
      const dt = Math.min(100, now - lastTime);
      lastTime = now;

      if (!started) {
        elapsedSinceStart += dt;
        if (elapsedSinceStart >= 300) {
          started = true;
          accumulator += elapsedSinceStart - 300;
        }
      } else {
        accumulator += dt;
      }

      while (started && accumulator >= TICK_MS) {
        stepSimulation();
        accumulator -= TICK_MS;
      }

      draw();
      rafId = requestAnimationFrame(loop);
    };

    draw();
    rafId = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [config]);

  return <canvas ref={canvasRef} className="block h-full w-full" />;
}
