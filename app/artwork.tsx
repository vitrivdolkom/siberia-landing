"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import type { sculpture } from "./sculpture";

// Ordered dithering, one canvas sample per visible square.
const bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function tide(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext("2d")!;
  let pixels: ImageData;
  function resize() {
    const step = canvas.clientWidth < 700 ? 3 : 4;
    canvas.width = Math.ceil(canvas.clientWidth / step);
    canvas.height = Math.ceil(canvas.clientHeight / step);
    pixels = ctx.createImageData(canvas.width, canvas.height);
  }
  resize();
  return {
    resize,
    draw(t: number, dx: number, dy: number) {
      const { width: w, height: h, data } = pixels;
      for (let i = 0; i < w; i++) {
        const x = i / w;
        const phase = x * 9 + t * 0.4 + dx * 0.4;
        const edge = Math.abs(x - 0.5) * 2;
        const a =
          0.46 + 0.15 * Math.sin(phase) + 0.055 * Math.cos(phase * 2.4 - t * 0.57) + dy * 0.05;
        const b = 0.42 + 0.18 * Math.sin(phase * 1.1 - t * 0.85 + 2);
        for (let j = 0; j < h; j++) {
          const y = j / h;
          const u = (y - a) * 6,
            v = (y - b) * 7;
          const light = (1 / (1 + u * u) + 0.55 / (1 + v * v)) * (0.14 + 0.71 * edge * edge);
          const grain = bayer[(i % 4) + 4 * (j % 4)] / 16;
          const idx = (j * w + i) * 4;
          data[idx] = 54;
          data[idx + 1] = 98;
          data[idx + 2] = 255;
          data[idx + 3] = Math.max(0, Math.floor(light * 2.1 + grain - 0.13)) * 52;
        }
      }
      ctx.putImageData(pixels, 0, 0);
    },
  };
}

export function Artwork() {
  const wave = useRef<HTMLCanvasElement>(null);
  const knot = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState<boolean>();
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPaused(preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);
  const stopped = useRef(true);
  useEffect(() => {
    stopped.current = paused ?? true;
  }, [paused]);

  useEffect(() => {
    const canvas = knot.current!;
    const hero = canvas.closest("section")!;
    const waves = tide(wave.current!);
    let shape: ReturnType<typeof sculpture>;
    let dead = false,
      frame = 0,
      time = 0,
      last = 0,
      lastWave = -1;
    let x = 0,
      y = 0,
      targetX = 0,
      targetY = 0;
    function move(event: PointerEvent) {
      targetX = event.clientX / innerWidth - 0.5;
      targetY = event.clientY / innerHeight - 0.5;
    }
    function paint() {
      waves.draw(time, x, y);
      shape?.draw(time, x, y, stopped.current ? 0 : scrollY / innerHeight);
    }
    function tick(now: number) {
      frame = requestAnimationFrame(tick);
      if (stopped.current || now - last < 24 || scrollY > hero.offsetHeight) return;
      time += Math.min(0.05, (now - last) * 0.001);
      last = now;
      x += (targetX - x) * 0.09;
      y += (targetY - y) * 0.09;
      if (time - lastWave > 0.065) {
        waves.draw(time, x, y);
        lastWave = time;
      }
      shape?.draw(time, x, y, scrollY / innerHeight);
    }
    const observer = new ResizeObserver(() => {
      waves.resize();
      paint();
    });
    observer.observe(wave.current!);
    import("./sculpture").then(({ sculpture }) => {
      if (dead) return;
      shape = sculpture(canvas);
      paint();
      if (shape) canvas.dataset.ready = "true";
    });
    window.addEventListener("pointermove", move);
    frame = requestAnimationFrame(tick);
    return () => {
      dead = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("pointermove", move);
      shape?.dispose();
    };
  }, []);
  return (
    <>
      <canvas ref={wave} aria-hidden="true" className="tide" />
      <div className="knot" aria-hidden="true">
        <canvas ref={knot} />
      </div>
      <button
        className="motion-toggle"
        aria-label={paused ? "Play animation" : "Pause animation"}
        onClick={() => setPaused(!paused)}
      >
        {paused ? <Play size={14} /> : <Pause size={14} />}
      </button>
    </>
  );
}
