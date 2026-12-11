import { useEffect, useRef } from "react";

const clamp = (value, low, high) => Math.min(high, Math.max(low, value));
const parseColor = (value) => {
  const hex = value.replace("#", "");
  const full = hex.length === 3 ? hex.split("").map((part) => part + part).join("") : hex;
  return [0, 2, 4].map((offset) => parseInt(full.slice(offset, offset + 2), 16));
};

export default function GradientASCII({
  colors = ["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"],
  shape = "horizon",
  characters = " =+xX0S8#@",
  cellSize = 18,
  density = 0.8,
  glyphOpacity = 0.85,
  gradientOpacity = 0.9,
  glow = 0.2,
  softness = 0.5,
  scale = 1,
  speed = 1,
  mouseInteraction = true,
  scrambleRadius = 0.1,
  clickEffect = "wave",
  lightMode = false,
  className = "",
  style,
}) {
  const hostRef = useRef(null);
  const canvasRef = useRef(null);
  const optionsRef = useRef(null);
  optionsRef.current = { colors, shape, characters, cellSize, density, glyphOpacity, gradientOpacity, glow, softness, scale, speed, mouseInteraction, scrambleRadius, clickEffect, lightMode };

  useEffect(() => {
    const host = hostRef.current;
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d", { alpha: true });
    if (!host || !canvas || !context) return undefined;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pointer = { x: -1, y: -1, time: 0, clickX: -1, clickY: -1, clickTime: -10 };
    let width = 1;
    let height = 1;
    let ratio = 1;
    let frame = 0;
    let lastDraw = 0;
    let visible = true;
    let disposed = false;
    let observer;

    const resize = () => {
      const rect = host.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(performance.now());
    };

    const draw = (now) => {
      if (disposed) return;
      const opts = optionsRef.current;
      context.clearRect(0, 0, width, height);
      const ramp = (opts.colors?.length ? opts.colors : ["#1e3fd8", "#f6f8ff", "#a5d8ff", "#38bdf8"]).slice(0, 8).map(parseColor);
      const chars = [...(opts.characters || " =+xX0S8#@")];
      if (!opts.lightMode && Number(opts.gradientOpacity) > 0) {
        const center = ramp[Math.min(2, ramp.length - 1)];
        const edge = ramp[0];
        const glow = context.createRadialGradient(width * 0.51, height * 0.57, height * 0.025, width * 0.51, height * 0.57, Math.max(width, height) * 0.72);
        glow.addColorStop(0, `rgba(${center[0]},${center[1]},${center[2]},${0.2 * Number(opts.gradientOpacity)})`);
        glow.addColorStop(0.34, `rgba(${edge[0]},${edge[1]},${edge[2]},${0.18 * Number(opts.gradientOpacity)})`);
        glow.addColorStop(0.72, `rgba(${edge[0]},${edge[1]},${edge[2]},${0.06 * Number(opts.gradientOpacity)})`);
        glow.addColorStop(1, `rgba(${edge[0]},${edge[1]},${edge[2]},0)`);
        context.fillStyle = glow;
        context.fillRect(0, 0, width, height);
      }
      const step = clamp(Number(opts.cellSize) || 18, 8, 64);
      const cols = Math.ceil(width / step);
      const rows = Math.ceil(height / (step * 1.12));
      const time = reduce ? 0 : now / 1000 * (Number(opts.speed) || 0);
      const centerY = opts.shape === "rise" ? height * 0.96 : height * 0.58;
      const spreadX = width * (opts.shape === "eclipse" ? 0.24 : 0.78) * (Number(opts.scale) || 1);
      const spreadY = height * (opts.shape === "pinch" ? 0.19 : 0.43) * (Number(opts.scale) || 1);
      const curve = (x) => centerY - height * 0.16 * (1 - (x * x)) + Math.sin(x * 2.6 + time * 0.22) * height * 0.012;
      for (let row = 0; row < rows; row += 1) {
        for (let col = 0; col < cols; col += 1) {
          const x = col * step + step * 0.5;
          const y = row * step * 1.12 + step * 0.56;
          const nx = (x - width * 0.5) / Math.max(1, spreadX);
          const ny = opts.shape === "eclipse" ? (y - height * 0.5) / Math.max(1, spreadY) : (y - curve(nx)) / Math.max(1, spreadY);
          let value = opts.shape === "pinch" ? Math.exp(-Math.pow(Math.abs(ny) * 1.65, 2)) * Math.exp(-nx * nx * 0.42) : Math.exp(-(nx * nx + ny * ny) * (1.1 + (1 - (Number(opts.softness) || 0.5))));
          if (opts.shape === "horizon" && y < curve(nx) - height * 0.04) value *= 0.42;
          if (opts.shape === "eclipse") value *= Math.min(1, Math.abs(Math.hypot(nx, ny) - 0.72) * 2.6);
          value *= 0.82 + 0.18 * Math.sin(x * 0.016 + time * 0.45);
          let cursorHot = 0;
          if (opts.mouseInteraction && pointer.x >= 0) {
            const distance = Math.hypot(x - pointer.x, y - pointer.y);
            cursorHot = Math.max(0, 1 - distance / (height * (Number(opts.scrambleRadius) || 0.1))) * (1 - Math.min(1, (now - pointer.time) / 1000));
            value = clamp(value + cursorHot * 0.7, 0, 1);
          }
          if (opts.clickEffect === "wave") {
            const radius = Math.max(0, (now - pointer.clickTime) / 2.1);
            const distance = Math.hypot(x - pointer.clickX, y - pointer.clickY);
            value = clamp(value + Math.max(0, 1 - Math.abs(distance - radius) / 42) * (1 - Math.min(1, radius / (height * 1.5))) * 0.7, 0, 1);
          }
          const cellNoise = (Math.sin(col * 127.1 + row * 311.7) * 43758.5453) % 1;
          const cellCoverage = Math.abs(cellNoise);
          if (value < 0.11 || cellCoverage > clamp(Number(opts.density) || 0.8, 0, 1)) continue;
          const rampIndex = Math.min(ramp.length - 1, value * (ramp.length - 1));
          const lower = Math.floor(rampIndex);
          const upper = Math.min(ramp.length - 1, lower + 1);
          const k = rampIndex - lower;
          const rgb = ramp[lower].map((part, index) => Math.round(part + (ramp[upper][index] - part) * k));
          const charIndex = clamp(Math.floor(value * (chars.length - 1)), 0, chars.length - 1);
          const glyph = chars[charIndex] || ".";
          const alpha = (0.12 + value * 0.56) * (Number(opts.glyphOpacity) || 0.85);
          if (Number(opts.gradientOpacity) > 0) {
            context.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${value * Number(opts.gradientOpacity) * 0.16})`;
            context.fillRect(x - step * 0.35, y - step * 0.25, step * 0.7, step * 0.5);
          }
          context.font = `${Math.max(8, step * 0.82)}px ui-monospace, SFMono-Regular, Menlo, monospace`;
          context.textAlign = "center";
          context.textBaseline = "middle";
          context.shadowColor = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${Math.min(0.7, Number(opts.glow) || 0.2)})`;
          context.shadowBlur = 8 * (Number(opts.glow) || 0.2);
          context.fillStyle = opts.lightMode ? `rgba(18,34,90,${alpha})` : `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${alpha})`;
          context.fillText(cursorHot > 0.45 ? chars[(charIndex + Math.floor(now / 80)) % chars.length] : glyph, x, y);
        }
      }
      context.shadowBlur = 0;
      if (!reduce && visible) frame = requestAnimationFrame((next) => {
        if (next - lastDraw >= 33) {
          lastDraw = next;
          draw(next);
        } else {
          frame = requestAnimationFrame((later) => {
            lastDraw = later;
            draw(later);
          });
        }
      });
    };

    const move = (event) => {
      const rect = host.getBoundingClientRect();
      pointer.x = event.clientX - rect.left;
      pointer.y = event.clientY - rect.top;
      pointer.time = performance.now();
    };
    const click = (event) => {
      const rect = host.getBoundingClientRect();
      pointer.clickX = event.clientX - rect.left;
      pointer.clickY = event.clientY - rect.top;
      pointer.clickTime = performance.now();
      if (!reduce) draw(pointer.clickTime);
    };
    const visibility = () => { visible = !document.hidden; if (visible && !reduce) draw(performance.now()); else cancelAnimationFrame(frame); };
    const intersection = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !reduce) draw(performance.now()); else cancelAnimationFrame(frame); });
    intersection.observe(host);
    observer = new ResizeObserver(resize);
    observer.observe(host);
    host.addEventListener("pointermove", move, { passive: true });
    host.addEventListener("pointerdown", click, { passive: true });
    document.addEventListener("visibilitychange", visibility);
    resize();
    if (!reduce) draw(performance.now());

    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      intersection.disconnect();
      host.removeEventListener("pointermove", move);
      host.removeEventListener("pointerdown", click);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  return <div ref={hostRef} className={`gradient-ascii-container ${className}`} style={style} aria-hidden="true"><canvas ref={canvasRef} className="gradient-ascii-canvas" /></div>;
}
