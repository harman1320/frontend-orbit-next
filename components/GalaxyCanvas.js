import { useEffect, useRef } from "react";

/**
 * Orbit's hero: a slowly turning spiral galaxy with three orbital rings.
 * Small "commits" travel along the rings and leave a fading trail behind
 * them, the way history trails behind a branch.
 *
 * - Canvas 2D only, no dependencies (~2,000 particles).
 * - Reads the theme from <html data-theme> on every frame, so it re-colors
 *   in the middle of a theme switch without any React state.
 * - Pauses when off-screen or when the tab is hidden.
 * - Honors prefers-reduced-motion: draws one still frame instead.
 */

const TAU = Math.PI * 2;
const ARMS = 3;
const TWIST = 5.4; // how tightly the arms wind
const TILT = 0.5; // vertical squash of the galaxy plane
const ROTATION = -0.32; // angle of the plane on screen

const PALETTES = {
  dark: {
    blend: "lighter",
    core: [255, 244, 226],
    mid: [124, 184, 255],
    outer: [170, 140, 255],
    green: [86, 211, 120],
    star: [205, 220, 255],
    ring: [110, 170, 255],
    label: [201, 209, 217],
    particleAlpha: [0.4, 1],
    starAlpha: 0.85,
    coreGlow: [
      [0, "rgba(255, 240, 220, 0.85)"],
      [0.1, "rgba(190, 212, 255, 0.42)"],
      [0.32, "rgba(96, 128, 235, 0.15)"],
      [1, "rgba(60, 90, 200, 0)"],
    ],
    haze: [
      [0.3, -0.1, 0.6, "rgba(120, 90, 255, 0.16)"],
      [-0.35, 0.2, 0.55, "rgba(60, 140, 255, 0.14)"],
      [0.1, 0.35, 0.45, "rgba(60, 200, 130, 0.07)"],
    ],
    nodes: [
      [86, 211, 120],
      [124, 184, 255],
      [190, 150, 255],
    ],
  },
  light: {
    blend: "source-over",
    core: [28, 52, 140],
    mid: [20, 90, 205],
    outer: [112, 72, 205],
    green: [20, 135, 70],
    star: [58, 78, 130],
    ring: [20, 90, 205],
    label: [58, 70, 86],
    particleAlpha: [0.22, 0.75],
    starAlpha: 0.5,
    coreGlow: [
      [0, "rgba(255, 255, 255, 0.95)"],
      [0.25, "rgba(130, 175, 245, 0.28)"],
      [1, "rgba(130, 175, 245, 0)"],
    ],
    haze: [
      [0.3, -0.1, 0.55, "rgba(130, 100, 240, 0.10)"],
      [-0.35, 0.2, 0.5, "rgba(70, 150, 255, 0.10)"],
      [0.1, 0.35, 0.4, "rgba(60, 190, 130, 0.07)"],
    ],
    nodes: [
      [20, 135, 70],
      [20, 90, 205],
      [112, 72, 205],
    ],
  },
};

const COMMITS = [
  { ring: 0, speed: 0.34, phase: 0.8, label: "main  a3f9c1e" },
  { ring: 1, speed: -0.2, phase: 3.4, label: "feat/search  7be21d0" },
  { ring: 2, speed: 0.13, phase: 5.2, label: "fix/login  c40a9f2" },
];
const RING_SCALE = [0.34, 0.6, 0.9];

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const gauss = () =>
  (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;
const easeOut = (t) => 1 - Math.pow(1 - t, 3);

function mix(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}

function colorAt(pal, t, pick) {
  if (pick < 0.07) return pal.green;
  if (t < 0.18) return mix(pal.core, pal.mid, t / 0.18);
  if (t < 0.6) return pal.mid;
  return mix(pal.mid, pal.outer, (t - 0.6) / 0.4);
}

export default function GalaxyCanvas({ className = "" }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let cx = 0;
    let cy = 0;
    let R = 0;
    let running = false;
    let visible = true;
    let raf = 0;
    let last = 0;
    let clock = reduceMotion ? 4 : 0; // seconds since mount (drives the intro)
    let themeName = "";
    let pal = PALETTES.dark;

    const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
    let particles = [];
    let stars = [];
    let shooting = null;
    let nextShot = 3 + Math.random() * 4;

    /* ---------- build ---------- */

    function build() {
      const area = w * h;
      const count = clamp(Math.round(area / 300), 2200, 4200);
      particles = [];

      for (let i = 0; i < count; i++) {
        const kind = Math.random();
        const bulge = kind < 0.14;
        const halo = !bulge && kind < 0.26;
        const t = bulge
          ? Math.abs(gauss()) * 0.16
          : halo
            ? Math.pow(Math.random(), 1.1)
            : Math.pow(Math.random(), 1.45);
        const arm = i % ARMS;
        const spread = 0.5 - 0.3 * t;
        const angle =
          bulge || halo
            ? Math.random() * TAU
            : (arm * TAU) / ARMS + t * TWIST + gauss() * spread;
        const bright = lerp(1, 0.35, t);
        particles.push({
          t: clamp(t * (1 + gauss() * 0.05), 0, 1.05),
          a: angle,
          w: 0.05 + 0.006 * (1 - t),
          s: Math.random() < 0.1 ? 2.2 : Math.random() < 0.45 ? 1.6 : 1.1,
          k: Math.random(), // color pick
          q: Math.random(), // alpha pick
          bright,
          tw: Math.random() < 0.12 ? Math.random() * TAU : -1,
          fill: "",
        });
      }

      const starCount = clamp(Math.round(area / 5200), 70, 260);
      stars = [];
      for (let i = 0; i < starCount; i++) {
        stars.push({
          x: Math.random(),
          y: Math.random(),
          r: Math.random() < 0.1 ? 1.5 : Math.random() * 0.8 + 0.35,
          p: Math.random() * TAU,
          sp: 0.6 + Math.random() * 1.6,
          d: 0.3 + Math.random() * 0.9, // parallax depth
        });
      }

      recolor();
    }

    function recolor() {
      const [lo, hi] = pal.particleAlpha;
      for (const p of particles) {
        const [r, g, b] = colorAt(pal, p.t, p.k);
        const alpha = lerp(lo, hi, p.q * 0.6 + p.bright * 0.4);
        p.fill = `rgba(${r | 0},${g | 0},${b | 0},${alpha.toFixed(3)})`;
        p.alpha = alpha;
      }
    }

    function resize() {
      const parent = canvas.parentElement;
      if (!parent) return;
      const rect = parent.getBoundingClientRect();
      w = Math.max(1, Math.round(rect.width));
      h = Math.max(1, Math.round(rect.height));
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (w >= 992) {
        cx = w * 0.68;
        cy = h * 0.44;
        R = Math.min(w * 0.46, h * 0.95);
      } else if (w >= 640) {
        cx = w * 0.62;
        cy = h * 0.34;
        R = w * 0.62;
      } else {
        cx = w * 0.55;
        cy = h * 0.27;
        R = w * 0.9;
      }

      build();
      if (!running) draw(0);
    }

    /* ---------- projection ---------- */

    const cosR = Math.cos(ROTATION);
    const sinR = Math.sin(ROTATION);

    function project(x, y, tilt, ox, oy) {
      const yy = y * tilt;
      return [cx + ox + x * cosR - yy * sinR, cy + oy + x * sinR + yy * cosR];
    }

    /* ---------- draw ---------- */

    function draw(dt) {
      const name = document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark";
      if (name !== themeName) {
        themeName = name;
        pal = PALETTES[name];
        recolor();
      }

      clock += dt;
      mouse.x = lerp(mouse.x, mouse.tx, 0.05);
      mouse.y = lerp(mouse.y, mouse.ty, 0.05);

      const intro = easeOut(clamp(clock / 2.6, 0, 1));
      const tilt = TILT + mouse.y * 0.035;
      const gx = mouse.x * 10;
      const gy = mouse.y * 7;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "source-over";

      /* background stars */
      ctx.fillStyle = `rgb(${pal.star[0]},${pal.star[1]},${pal.star[2]})`;
      for (const s of stars) {
        const tw = 0.55 + 0.45 * Math.sin(clock * s.sp + s.p);
        ctx.globalAlpha = pal.starAlpha * tw * intro;
        const sx = s.x * w + mouse.x * 14 * s.d;
        const sy = s.y * h + mouse.y * 10 * s.d;
        ctx.fillRect(sx, sy, s.r, s.r);
      }

      ctx.globalCompositeOperation = pal.blend;

      /* nebula haze */
      for (const [hx, hy, hr, color] of pal.haze) {
        const ang = clock * 0.03;
        const px = cx + (hx * Math.cos(ang) - hy * Math.sin(ang)) * R;
        const py = cy + (hx * Math.sin(ang) + hy * Math.cos(ang)) * R * 0.55;
        const rad = hr * R;
        const g = ctx.createRadialGradient(px, py, 0, px, py, rad);
        g.addColorStop(0, color);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.globalAlpha = intro;
        ctx.fillStyle = g;
        ctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      }

      /* core glow */
      {
        const rad = R * 0.62 * (0.7 + 0.3 * intro);
        const g = ctx.createRadialGradient(cx + gx, cy + gy, 0, cx + gx, cy + gy, rad);
        for (const [stop, color] of pal.coreGlow) g.addColorStop(stop, color);
        ctx.globalAlpha = intro;
        ctx.fillStyle = g;
        ctx.fillRect(cx + gx - rad, cy + gy - rad, rad * 2, rad * 2);
      }

      /* spiral particles */
      const spin = clock;
      const pull = 1 - intro; // particles spiral outward while the intro plays
      for (const p of particles) {
        const ang = p.a + p.w * spin + pull * 1.3 * (1 - p.t);
        const rad = p.t * R * (0.5 + 0.5 * intro);
        const [x, y] = project(
          Math.cos(ang) * rad,
          Math.sin(ang) * rad,
          tilt,
          gx,
          gy,
        );
        if (x < -4 || x > w + 4 || y < -4 || y > h + 4) continue;

        let a = intro;
        if (p.tw >= 0) a *= 0.55 + 0.45 * Math.sin(clock * 2.2 + p.tw);
        ctx.globalAlpha = a;
        ctx.fillStyle = p.fill;
        ctx.fillRect(x, y, p.s, p.s);
      }

      ctx.globalCompositeOperation = "source-over";

      /* orbital rings */
      const ringRgb = `${pal.ring[0]},${pal.ring[1]},${pal.ring[2]}`;
      for (let i = 0; i < RING_SCALE.length; i++) {
        const rx = RING_SCALE[i] * R * (0.6 + 0.4 * intro);
        ctx.save();
        ctx.translate(cx + gx, cy + gy);
        ctx.rotate(ROTATION);
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, rx * tilt, 0, 0, TAU);
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${ringRgb},${(i === 2 ? 0.16 : 0.22) * intro})`;
        ctx.setLineDash(i === 2 ? [2, 9] : i === 1 ? [] : [1, 5]);
        ctx.stroke();
        ctx.restore();
      }
      ctx.setLineDash([]);

      /* commits travelling on the rings */
      const showLabels = w >= 760 && intro > 0.85;
      ctx.font = '500 11px "Geist Mono", ui-monospace, Menlo, monospace';
      ctx.textBaseline = "middle";

      COMMITS.forEach((c, i) => {
        const rx = RING_SCALE[c.ring] * R * (0.6 + 0.4 * intro);
        const theta = c.phase + clock * c.speed;
        const nodeRgb = pal.nodes[i];
        const dir = Math.sign(c.speed);

        // trail = history behind the commit
        const steps = 34;
        const span = 0.9 * dir;
        let prev = null;
        for (let k = steps; k >= 0; k--) {
          const th = theta - (k / steps) * span;
          const [x, y] = project(
            Math.cos(th) * rx,
            Math.sin(th) * rx,
            tilt,
            gx,
            gy,
          );
          if (prev) {
            const f = 1 - k / steps;
            ctx.beginPath();
            ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(x, y);
            ctx.strokeStyle = `rgba(${nodeRgb[0]},${nodeRgb[1]},${nodeRgb[2]},${(f * f * 0.7 * intro).toFixed(3)})`;
            ctx.lineWidth = 0.6 + f * 1.6;
            ctx.stroke();
          }
          prev = [x, y];
        }

        const [nx, ny] = project(Math.cos(theta) * rx, Math.sin(theta) * rx, tilt, gx, gy);

        const glow = ctx.createRadialGradient(nx, ny, 0, nx, ny, 16);
        glow.addColorStop(0, `rgba(${nodeRgb[0]},${nodeRgb[1]},${nodeRgb[2]},${0.55 * intro})`);
        glow.addColorStop(1, `rgba(${nodeRgb[0]},${nodeRgb[1]},${nodeRgb[2]},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(nx - 16, ny - 16, 32, 32);

        ctx.beginPath();
        ctx.arc(nx, ny, 3.2, 0, TAU);
        ctx.fillStyle = `rgba(${nodeRgb[0]},${nodeRgb[1]},${nodeRgb[2]},${intro})`;
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = themeName === "light" ? `rgba(255,255,255,${intro})` : `rgba(13,17,23,${intro})`;
        ctx.stroke();

        if (showLabels) {
          ctx.fillStyle = `rgba(${pal.label[0]},${pal.label[1]},${pal.label[2]},${0.62 * intro})`;
          ctx.textAlign = "left";
          ctx.fillText(c.label, nx + 12, ny - 11);
        }
      });

      /* shooting star */
      if (!reduceMotion) {
        if (!shooting && clock > nextShot && intro >= 1) {
          const fromRight = Math.random() < 0.7;
          shooting = {
            x: fromRight ? w * (0.55 + Math.random() * 0.4) : w * Math.random() * 0.5,
            y: h * (0.05 + Math.random() * 0.25),
            vx: (fromRight ? -1 : 1) * (520 + Math.random() * 240),
            vy: 230 + Math.random() * 120,
            life: 0,
          };
          nextShot = clock + 5 + Math.random() * 7;
        }
        if (shooting) {
          shooting.life += dt;
          shooting.x += shooting.vx * dt;
          shooting.y += shooting.vy * dt;
          const f = shooting.life / 1.1;
          if (f >= 1) {
            shooting = null;
          } else {
            const len = 120;
            const mag = Math.hypot(shooting.vx, shooting.vy);
            const tx = shooting.x - (shooting.vx / mag) * len;
            const ty = shooting.y - (shooting.vy / mag) * len;
            const g = ctx.createLinearGradient(shooting.x, shooting.y, tx, ty);
            const c = pal.star;
            const fade = Math.sin(f * Math.PI);
            g.addColorStop(0, `rgba(${c[0]},${c[1]},${c[2]},${0.9 * fade})`);
            g.addColorStop(1, `rgba(${c[0]},${c[1]},${c[2]},0)`);
            ctx.beginPath();
            ctx.moveTo(shooting.x, shooting.y);
            ctx.lineTo(tx, ty);
            ctx.strokeStyle = g;
            ctx.lineWidth = 1.4;
            ctx.stroke();
          }
        }
      }

      ctx.globalAlpha = 1;
    }

    /* ---------- loop ---------- */

    function frame(now) {
      if (!running) return;
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduceMotion) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }

    function stop() {
      running = false;
      cancelAnimationFrame(raf);
    }

    function sync() {
      if (visible && !document.hidden) start();
      else stop();
    }

    /* ---------- events ---------- */

    const onMove = (event) => {
      mouse.tx = (event.clientX / window.innerWidth - 0.5) * 2;
      mouse.ty = (event.clientY / window.innerHeight - 0.5) * 2;
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas.parentElement);

    const intersection = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        sync();
      },
      { threshold: 0 },
    );
    intersection.observe(canvas);

    document.addEventListener("visibilitychange", sync);
    if (!reduceMotion) window.addEventListener("pointermove", onMove, { passive: true });

    resize();
    sync();

    // Reduced motion draws a single frame; keep it in step with theme changes.
    let themeObserver;
    if (reduceMotion) {
      themeObserver = new MutationObserver(() => draw(0));
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["data-theme"],
      });
    }

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      themeObserver?.disconnect();
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} className={className} aria-hidden="true" />;
}
