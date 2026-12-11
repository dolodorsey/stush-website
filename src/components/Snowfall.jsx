'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';

// Winter (2026-12-11): soft snowfall over the whole site.
// - Never covers the homepage film: fades out while .flag-hero is on screen.
// - Flakes have a faint cool rim so they read on cream pages as well as black.
// - Off for "reduce motion" users; pauses when the tab is hidden.

function sprite(size) {
  const c = document.createElement('canvas');
  const r = Math.ceil(size * 2 + 4);
  c.width = c.height = r * 2;
  const g = c.getContext('2d');
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(0.35, 'rgba(255,255,255,.95)');
  grad.addColorStop(0.55, 'rgba(214,228,240,.55)');
  grad.addColorStop(0.8, 'rgba(120,145,170,.14)');
  grad.addColorStop(1, 'rgba(120,145,170,0)');
  g.fillStyle = grad;
  g.beginPath();
  g.arc(r, r, r, 0, Math.PI * 2);
  g.fill();
  return c;
}

export default function Snowfall() {
  const ref = useRef(null);
  const pathname = usePathname();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const sprites = [1.1, 1.8, 2.6, 3.6].map(sprite);
    let width = 0;
    let height = 0;
    let flakes = [];
    let raf = 0;
    let last = performance.now();
    let running = true;
    let wind = 0;

    const make = (initial) => {
      const depth = Math.random();
      const layer = depth < 0.45 ? 0 : depth < 0.75 ? 1 : depth < 0.93 ? 2 : 3;
      return {
        x: Math.random() * width,
        y: initial ? Math.random() * height : -20 - Math.random() * 60,
        layer,
        speed: 18 + layer * 16 + Math.random() * 14,
        sway: 8 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        freq: 0.4 + Math.random() * 0.8,
        alpha: 0.55 + layer * 0.12,
      };
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.min(width < 700 ? 45 : 120, Math.round((width * height) / 14000));
      while (flakes.length < target) flakes.push(make(true));
      flakes.length = target;
    };

    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      wind += (Math.sin(now / 5200) * 14 - wind) * 0.02;
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        f.phase += f.freq * dt;
        f.y += f.speed * dt;
        f.x += (Math.sin(f.phase) * f.sway + wind * (0.5 + f.layer * 0.3)) * dt;
        if (f.y > height + 20) Object.assign(f, make(false));
        if (f.x > width + 20) f.x = -20;
        if (f.x < -20) f.x = width + 20;
        const s = sprites[f.layer];
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(s, f.x - s.width / 2, f.y - s.height / 2);
      }
      ctx.globalAlpha = 1;
      if (running) raf = requestAnimationFrame(tick);
    };

    const start = () => {
      if (running && raf) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    raf = requestAnimationFrame(tick);
    window.addEventListener('resize', resize);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVisibility);

    // Keep the homepage film clean: no snow while it is on screen.
    let observer;
    const hero = document.querySelector('.flag-hero');
    if (hero && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        const covering = entry.isIntersecting && entry.intersectionRatio > 0.25;
        canvas.classList.toggle('is-resting', covering);
      }, { threshold: [0, 0.25, 0.5, 1] });
      observer.observe(hero);
    }

    return () => {
      stop();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibility);
      observer?.disconnect();
      canvas.classList.remove('is-resting');
    };
  }, [pathname]);

  return <canvas ref={ref} className="snowfall" aria-hidden="true" />;
}
