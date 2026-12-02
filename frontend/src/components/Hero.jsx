import React, { useEffect, useRef } from 'react';
import Circuit from './Circuit';
import './Hero.css';
import logo from '../assets/arzi.png';

const COLORS = ['#2f9e5f', '#4cbb7a', '#7fd39e', '#b5ebc6', '#ffffff'];
const BUILD = 1500; // ms to grow the tree
const INSTAGRAM_URL = 'https://www.instagram.com/m/arzicode.lb/';

function CircuitCedar() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: -999, y: -999 };
    const img = new Image();
    let dots = [], links = [], size = 0, cell = 4, frame = 0, start = 0, visible = true;

    const build = () => {
      size = canvas.clientWidth;
      if (!size || !img.naturalWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.height = size * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cell = Math.max(3.5, size / 104);

      const off = document.createElement('canvas');
      off.width = off.height = Math.round(size);
      const o = off.getContext('2d', { willReadFrequently: true });
      const k = (size * 0.98) / Math.max(img.naturalWidth, img.naturalHeight);
      const w = img.naturalWidth * k, h = img.naturalHeight * k;
      o.drawImage(img, (size - w) / 2, (size - h) / 2, w, h);
      const px = o.getImageData(0, 0, off.width, off.height).data;

      dots = [];
      links = [];
      for (let y = cell / 2; y < size; y += cell) {
        for (let x = cell / 2; x < size; x += cell) {
          const i = (Math.floor(y) * off.width + Math.floor(x)) * 4;
          if (px[i + 3] < 128 || (px[i] > 200 && px[i + 1] > 200 && px[i + 2] > 200)) continue;
          const height = 1 - (y - (size - h) / 2) / h;
          const isPad = Math.random() < 0.14;
          dots.push({
            x, y, ox: 0, oy: 0,
            sx: size / 2 + (Math.random() - 0.5) * size * 0.06,
            sy: size * 0.98,
            delay: height * 0.35 + Math.random() * 0.08,
            tone: Math.min(2, Math.floor(Math.random() * 2 + height * 1.4)),
            seed: Math.random() * 6.28,
            isPad,
          });
        }
      }

      for (let a = 0; a < dots.length; a += 3) {
        for (let b = a + 1; b < Math.min(dots.length, a + 24); b += 2) {
          const dx = Math.abs(dots[a].x - dots[b].x);
          const dy = Math.abs(dots[a].y - dots[b].y);
          if (dx > cell * 1.2 && dx < cell * 4.5 && dy < cell * 0.8) {
            links.push([a, b, 'h']);
            break;
          }
        }
      }
    };

    const ease = (t) => 1 - Math.pow(1 - t, 3);
    const clamp = (t) => Math.max(0, Math.min(1, t));

    const draw = (now) => {
      if (!start) start = now;
      const t = calm ? BUILD * 2 : now - start;
      ctx.clearRect(0, 0, size, size);

      const wave = !calm && t > BUILD ? size * (1.1 - (((t - BUILD) % 3200) / 1650)) : -999;
      const reach = size * 0.19;

      const pos = new Array(dots.length);
      for (let idx = 0; idx < dots.length; idx++) {
        const d = dots[idx];
        const p = clamp((t / BUILD - d.delay) / 0.28);
        if (p <= 0) {
          pos[idx] = null;
          continue;
        }
        const up = ease(clamp(p / 0.55));
        const out = ease(clamp((p - 0.45) / 0.55));
        const dx = d.x - mouse.x, dy = d.y - mouse.y;
        const near = Math.max(0, 1 - Math.hypot(dx, dy) / reach);
        d.ox += (dx * near * 0.62 - d.ox) * 0.14;
        d.oy += (dy * near * 0.62 - d.oy) * 0.14;

        const x = d.sx + (d.x - d.sx) * out + d.ox;
        const y = d.sy + (d.y - d.sy) * up + d.oy;
        const lit = Math.max(0, 1 - Math.abs(d.y - wave) / (size * 0.08));
        const spark = !calm && Math.sin(now / 550 + d.seed * 9) > 0.994;
        let color = d.tone;
        if (p < 1 || near > 0.32 || lit > 0.32) color = 3;
        if (spark || lit > 0.78) color = 4;
        pos[idx] = { x, y, lit, spark, color, near, p };
      }

      ctx.save();
      ctx.lineWidth = Math.max(1, cell * 0.22);
      for (const [a, b] of links) {
        const pa = pos[a], pb = pos[b];
        if (!pa || !pb) continue;
        const glow = Math.max(pa.lit, pb.lit);
        ctx.strokeStyle = glow > 0.4 ? 'rgba(200, 255, 220, 0.34)' : 'rgba(127, 211, 158, 0.14)';
        ctx.beginPath();
        ctx.moveTo(pa.x, pa.y);
        ctx.lineTo(pb.x, pb.y);
        ctx.stroke();
      }
      ctx.restore();

      for (let idx = 0; idx < dots.length; idx++) {
        const d = dots[idx];
        const pt = pos[idx];
        if (!pt) continue;

        const s = cell * (0.82 + pt.lit * 0.28 - pt.near * 0.18);
        ctx.fillStyle = COLORS[pt.color];

        if (pt.lit > 0.65 || pt.spark) {
          ctx.save();
          ctx.shadowColor = '#9fd6b0';
          ctx.shadowBlur = cell * 2.2;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, s * 0.58, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (d.isPad) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, s * 0.54, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const rPad = Math.min(2, s * 0.28);
          ctx.beginPath();
          ctx.roundRect(pt.x - s / 2, pt.y - s / 2, s, s, rPad);
          ctx.fill();
        }
      }
    };

    const loop = (now) => {
      if (visible) draw(now);
      frame = requestAnimationFrame(loop);
    };

    const move = (e) => {
      const r = canvas.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    };
    const leave = () => { mouse.x = mouse.y = -999; };
    const replay = () => { start = 0; };

    canvas.addEventListener('pointermove', move);
    canvas.addEventListener('pointerleave', leave);
    canvas.addEventListener('pointercancel', leave);
    canvas.addEventListener('click', replay);

    const resize = new ResizeObserver(() => {
      if (canvas.clientWidth !== size) build();
    });
    const seen = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });

    const startAnimation = () => {
      build();
      if (!size) {
        frame = requestAnimationFrame(startAnimation);
        return;
      }
      resize.observe(canvas);
      seen.observe(canvas);
      start = 0;
      frame = requestAnimationFrame(loop);
    };

    if (img.complete && img.naturalWidth) {
      startAnimation();
    } else {
      img.onload = startAnimation;
    }
    img.src = logo;

    return () => {
      img.onload = null;
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      canvas.removeEventListener('pointermove', move);
      canvas.removeEventListener('pointerleave', leave);
      canvas.removeEventListener('pointercancel', leave);
      canvas.removeEventListener('click', replay);
    };
  }, []);

  return <canvas ref={canvasRef} role="img" aria-label="ARZICode.lb cedar logo" />;
}

export default function Hero() {
  return (
    <section className="hero-section">
      <Circuit theme="dark" />
      <div className="hero-container">
        <div className="hero-content">
          <h1>We turn ideas into <span>digital solutions</span>.</h1>
          <p>
            ARZICode.lb architects high-performance websites, custom web & mobile applications, and resilient business management systems engineered for enduring impact.
          </p>
          <div className="hero-actions">
            <a
              href={INSTAGRAM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Let's Talk
            </a>
            <a href="#case-studies" className="btn-secondary">Explore Our Work</a>
          </div>
        </div>
        <div className="hero-visual">
          <div className="canvas-wrapper">
            <CircuitCedar />
          </div>
        </div>
      </div>
    </section>
  );
}